import { randomInt, createHmac, timingSafeEqual } from "crypto";
import config from "../../config";
import { prisma } from "../../lib/prisma";
import {
  
  IForgotPassword,
  IGoogleLogin,
  Ilogin,
  IPendingRegistration,
  IRegisterUser,
  IResetPassword,
  IVerifyEmail,
} from "./auth.interface";
import bcrypt from "bcryptjs";
import { redisClient } from "../../lib/redis";
import {
  sendForgotPasswordEmail,
  sendResetPasswordSuccessEmail,
  sendVerificationEmail,
  sendWelcomeEmail,
} from "../../utils/sendVerificationEmail";
import { jwtUtilis } from "../../utils/jwt";
import { TokenPayload } from "google-auth-library";
import { googleClient } from "../../lib/googleAuth";
import { AuthProvider } from "../../generated/prisma/enums";


const pendingRegisterUserIntoDB = async (payload: IRegisterUser) => {
  const { name, email, password, phone } = payload;

  const normalizeEmail = email.trim().toLowerCase();

  const isUserExists = await prisma.user.findUnique({
    where: { email: normalizeEmail },
  });
  if (isUserExists) {
    throw new Error("User already exists");
  }

  const hashPassword = await bcrypt.hash(
    password,
    Number(config.bcrypt_salt_rounds),
  );

  const otp = randomInt(100000, 1000000).toString();
  if (!config.otp_secret) {
    throw new Error("Invalid OTP");
  }

  const otpHash = createHmac("sha256", config.otp_secret)
    .update(otp)
    .digest("hex");

  const pendingRegisterUser: IPendingRegistration = {
    name,
    email: normalizeEmail,
    phone,
    passwordHash: hashPassword,
    otpHash,
    attempts: 4,
  };

  const redisKey = `medimart:pending-registration:${normalizeEmail}`;
  await redisClient.set(redisKey, JSON.stringify(pendingRegisterUser), {
    EX: 300,
  });
  try {
    await sendVerificationEmail(email, name, otp);
  } catch (error) {
    await redisClient.del(redisKey);
    throw new Error("Verification Failed");
  }
  return {
    email: normalizeEmail,
    message: "OTP sent your email.Please verify your email",
  };
};

const verifyEmailAndCreateUserIntoDB = async (payload: IVerifyEmail) => {
  const { email, otp } = payload;
  const normalizeEmail = email.trim().toLowerCase();
  const redisKey = `medimart:pending-registration:${normalizeEmail}`;

  const pendingData = await redisClient.get(redisKey);
  if (!pendingData) {
    throw new Error("Registration expired or not found");
  }

  const pendingRegistration: IPendingRegistration = JSON.parse(
    pendingData as string,
  );
  const incomingOtpHash = createHmac("sha256", config.otp_secret)
    .update(otp)
    .digest("hex");

  const isOtpValid =
    incomingOtpHash.length === pendingRegistration.otpHash.length &&
    timingSafeEqual(
      Buffer.from(incomingOtpHash, "hex"),
      Buffer.from(pendingRegistration.otpHash, "hex"),
    );

  if (!isOtpValid) {
    throw new Error("Invalid OTP");
  }

  const role = await prisma.role.upsert({
    where: { name: pendingRegistration.roleName || "USER" },
    update: {},
    create: { name: pendingRegistration.roleName || "USER" },
  });

  const result = await prisma.user.create({
    data: {
      name: pendingRegistration.name,
      email: pendingRegistration.email,
      passwordHash: pendingRegistration.passwordHash,
      phone: pendingRegistration.phone,
      emailVerifiedAt: new Date(),

      role: {
        connect: {
          id: role.id,
        },
      },
    },
    omit: {
      passwordHash: true,
    },
  });
  await redisClient.del(redisKey);
  return result;
};

const loginUserIntoDB = async (payload: Ilogin) => {
  const { email, password } = payload;
  const normalizeEmail = email.trim().toLowerCase();
  const isUserExists = await prisma.user.findUnique({
    where: { email: normalizeEmail },
    include: {
      role: true,
    },
  });
  if (!isUserExists) {
    throw new Error("Invalid email or password");
  }

  if (isUserExists.status === "DELETED") {
    throw new Error("User is deleted");
  }
  if (isUserExists.status === "BLOCKED") {
    throw new Error("User is blocked.Please contact support team");
  }
  if (!isUserExists.emailVerifiedAt) {
    throw new Error("Please verify your email");
  }
  const isPasswordMatch = await bcrypt.compare(
    password,
    isUserExists.passwordHash,
  );
  if (!isPasswordMatch) {
    throw new Error("Invalid email or password");
  }
  // first time login user welcome message
  const isFirstLogin = !isUserExists.lastLoginAt;
  await prisma.user.update({
    where: { id: isUserExists.id },
    data: {
      lastLoginAt: new Date(),
    },
  });
  if (isFirstLogin) {
    const userName = isUserExists.name || isUserExists.email.split("@")[0];

    sendWelcomeEmail(isUserExists.email, userName).catch((err: unknown) => {
      console.error("Failed to send welcome email:", err);
    });
  }
  // create jwt
  const jwtPayload = {
    id: isUserExists.id,
    email: isUserExists.email,
    role: isUserExists.role.name,
  };
  // create accesstoken
  const accessToken = jwtUtilis.createToken(
    jwtPayload,
    config.jwt_access_secret as string,
    config.jwt_access_expire_in as string,
  );
  // create refreshtoken
  const refreshToken = jwtUtilis.createToken(
    jwtPayload,
    config.jwt_refresh_secret as string,
    config.jwt_refresh_expire_in as string,
  );
  return {
    accessToken,
    refreshToken,
    user: {
      id: isUserExists.id,
      email: isUserExists.email,
      role: isUserExists.role.name,
      profileImage: isUserExists.profileImage,
    },
  };
};

const getMyProfileIntoDB = async (userId: string) => {
  const result = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      name: true,
      email: true,
      profileImage: true,
      status: true,
      emailVerifiedAt: true,
      lastLoginAt: true,
      createdAt: true,
      updatedAt: true,
      role: {
        select: {
          id: true,
          name: true,
        },
      },
    },
  });
  if (!result) {
    throw new Error("User not found");
  }
  return result;
};

const forgotPasswordIntoDB = async (payload: IForgotPassword) => {
  const { email } = payload;
  const normalizeEmail = email.trim().toLowerCase();
  const isUserExists = await prisma.user.findUnique({
    where: { email: normalizeEmail },
    include: {
      authAccounts: true,
    },
  });
  if (!isUserExists) {
    throw new Error("User doest not exists");
  }

  if (isUserExists.status === "BLOCKED") {
    throw new Error("User is blocked");
  }
  if (isUserExists.deletedAt || isUserExists.status === "DELETED") {
    throw new Error("User is deleted");
  }

  if (!isUserExists.emailVerifiedAt) {
    throw new Error("User is not verified");
  }
  const isGoogleUser = isUserExists.authAccounts.some((account) => {
    account.provider === "GOOGLE";
  });
  if (isGoogleUser) {
    throw new Error("User has account with google");
  }

  const otp = randomInt(100000, 1000000).toString();
  const redisKey = `medimart:forgot-password:${isUserExists.email}`;
  await redisClient.set(redisKey, otp, {
    expiration: {
      type: "EX",
      value: 5 * 60,
    },
  });
  try {
    sendForgotPasswordEmail(isUserExists.email, isUserExists.name, otp);
  } catch (error) {
    await redisClient.del(redisKey);
    console.log("Failed to send code");
  }
  return {
    email: isUserExists.email,
  };
};

const resetPasswordIntoDB = async (payload: IResetPassword) => {
  const { email, otp, newPassword } = payload;
  const normalizeEmail = email.trim().toLowerCase();
  const redisKey = `medimart:forgot-password:${normalizeEmail}`;
  const savedOtp = await redisClient.get(redisKey);
  if (!savedOtp) {
    throw new Error("OTP has expired or is invalid");
  }
  if (savedOtp !== otp) {
    throw new Error("Invalid OTP");
  }

  const isUserExists = await prisma.user.findUnique({
    where: { email: normalizeEmail },
  });
  if (!isUserExists) {
    throw new Error("User not found");
  }
  const hashPassword = await bcrypt.hash(
    newPassword,
    Number(config.bcrypt_salt_rounds),
  );

  await prisma.user.update({
    where: { email: normalizeEmail },
    data: {
      passwordHash: hashPassword,
    },
  });
  try {
    sendResetPasswordSuccessEmail(isUserExists.name, isUserExists.email);
  } catch (error) {
    redisClient.del(redisKey);
    console.log("Failed to send code");
  }
};

// const googleLoginIntoDB = async (payload: IGoogleLogin) => {
//   const { idToken } = payload;

//   let googleUser: TokenPayload | null | undefined = null;

//   try {
//     const ticket = await googleClient.verifyIdToken({
//       idToken,
//       audience: config.google_client_id,
//     });
//     googleUser = ticket.getPayload();
//   } catch (error) {
//     console.log("Google verification error", error);
//   }

//   if (!googleUser || !googleUser.email || !googleUser.sub) {
//     throw new Error("Invalid Google token or missing email");
//   }

//   if (googleUser.email_verified === false) {
//     throw new Error("Google email is not verified");
//   }

//   const email = googleUser.email.trim().toLowerCase();
//   const googleId = googleUser.sub;
//   const firstName =
//     googleUser.given_name?.trim() ||
//     googleUser.name?.trim() ||
//     email.split("@")[0];
//   const lastName = googleUser.family_name?.trim() || "";
//   const fullName = `${firstName} ${lastName}`.trim();
//   const picture = googleUser.picture ?? null;

//   const user = await prisma.$transaction(async (tx) => {
//     let existingUser = await tx.user.findUnique({
//       where: { email },
//       include: {
//         authAccounts: true,
//         // role:true,
//       },
//     });

//     if (existingUser) {
//       if (existingUser.status === "BLOCKED") {
//         throw new Error("User is blocked");
//       }

//       if (existingUser.status === "DELETED" || existingUser.deletedAt) {
//         throw new Error("User is deleted");
//       }

//       const hasCredentialAccount = existingUser.authAccounts.some(
//         (account) => account.provider === AuthProvider.CREDENTIAL,
//       );

//       if (hasCredentialAccount) {
//         throw new Error(
//           "An account already exists with this email. Please login using your password.",
//         );
//       }

//       existingUser = await tx.user.update({
//         where: { id: existingUser.id },
//         data: {
//           emailVerifiedAt: existingUser.emailVerifiedAt ?? new Date(),
//           lastLoginAt: new Date(),
//         },
//         include: { authAccounts: true },
//       });
//     } else {
//       const defaultRole = await tx.role.findUnique({
//         where: { name: "USER" },
//       });

//       if (!defaultRole) {
//         throw new Error("Default USER role not found");
//       }

//       existingUser = await tx.user.create({
//         data: {
//           email,
//           name: fullName,
//           profileImage: picture,
//           emailVerifiedAt: new Date(),
//           lastLoginAt: new Date(),
//           roleId: defaultRole.id,
//         },
//         include: {
//           authAccounts: true,
//         },
//       });
//     }

//     await tx.authAccount.upsert({
//       where: {
//         provider_providerAccountId: {
//           provider: AuthProvider.GOOGLE,
//           providerAccountId: googleId,
//         },
//       },
//       update: {
//         userId: existingUser.id,
//         idToken,
//         expiresAt: googleUser.exp ? new Date(googleUser.exp * 1000) : null,
//         metadata: {
//           firstName,
//           lastName,
//           picture,
//         },
//       },
//       create: {
//         userId: existingUser.id,
//         provider: AuthProvider.GOOGLE,
//         providerAccountId: googleId,
//         idToken,
//         expiresAt: googleUser.exp ? new Date(googleUser.exp * 1000) : null,
//         metadata: {
//           firstName,
//           lastName,
//           picture,
//         },
//       },
//     });

//     return existingUser;
//   });

//   const jwtPayload = {
//     id: user.id,
//     email: user.email,
//     role: user.roleId,
//   };

//   const accessToken = jwtUtilis.createToken(
//     jwtPayload,
//     config.jwt_access_secret as string,
//     config.jwt_access_expire_in as string,
//   );

//   const refreshToken = jwtUtilis.createToken(
//     jwtPayload,
//     config.jwt_refresh_secret as string,
//     config.jwt_refresh_expire_in as string,
//   );

//   return {
//     accessToken,
//     refreshToken,
//     user: {
//       id: user.id,
//       email: user.email,
//       name: user.name,
//       role: user.roleId,
//     },
//   };
// };

const googleLoginIntoDB = async (payload: IGoogleLogin) => {
  const { idToken } = payload;

  let googleUser: TokenPayload | null | undefined = null;

  try {
    const ticket = await googleClient.verifyIdToken({
      idToken,
      audience: config.google_client_id,
    });
    googleUser = ticket.getPayload();
  } catch (error) {
    console.log("Google verification error", error);
  }

  if (!googleUser || !googleUser.email || !googleUser.sub) {
    throw new Error("Invalid Google token or missing email");
  }

  if (googleUser.email_verified === false) {
    throw new Error("Google email is not verified");
  }

  const email = googleUser.email.trim().toLowerCase();
  const googleId = googleUser.sub;
  const firstName =
    googleUser.given_name?.trim() ||
    googleUser.name?.trim() ||
    email.split("@")[0];
  const lastName = googleUser.family_name?.trim() || "";
  const fullName = `${firstName} ${lastName}`.trim();
  const picture = googleUser.picture ?? null;

  const user = await prisma.$transaction(async (tx) => {
    let existingUser = await tx.user.findUnique({
      where: { email },
      include: {
        authAccounts: true,
        role: true,
      },
    });

    if (existingUser) {
      if (existingUser.status === "BLOCKED") {
        throw new Error("User is blocked");
      }

      if (existingUser.status === "DELETED" || existingUser.deletedAt) {
        throw new Error("User is deleted");
      }

      const hasCredentialAccount = existingUser.authAccounts.some(
        (account) => account.provider === AuthProvider.CREDENTIAL,
      );

      if (hasCredentialAccount) {
        throw new Error(
          "An account already exists with this email. Please login using your password.",
        );
      }

      existingUser = await tx.user.update({
        where: { id: existingUser.id },
        data: {
          emailVerifiedAt: existingUser.emailVerifiedAt ?? new Date(),
          lastLoginAt: new Date(),
        },
        include: {
          authAccounts: true,
          role: true,
        },
      });
    } else {
      const defaultRole = await tx.role.findUnique({
        where: { name: "USER" },
      });

      if (!defaultRole) {
        throw new Error("Default USER role not found");
      }

      existingUser = await tx.user.create({
        data: {
          email,
          name: fullName,
          profileImage: picture,
          emailVerifiedAt: new Date(),
          lastLoginAt: new Date(),
          roleId: defaultRole.id,
        },
        include: {
          authAccounts: true,
          role: true,
        },
      });
    }

    await tx.authAccount.upsert({
      where: {
        provider_providerAccountId: {
          provider: AuthProvider.GOOGLE,
          providerAccountId: googleId,
        },
      },
      update: {
        userId: existingUser.id,
        idToken,
        expiresAt: googleUser.exp ? new Date(googleUser.exp * 1000) : null,
        metadata: {
          firstName,
          lastName,
          picture,
        },
      },
      create: {
        userId: existingUser.id,
        provider: AuthProvider.GOOGLE,
        providerAccountId: googleId,
        idToken,
        expiresAt: googleUser.exp ? new Date(googleUser.exp * 1000) : null,
        metadata: {
          firstName,
          lastName,
          picture,
        },
      },
    });

    return existingUser;
  });

  const jwtPayload = {
    id: user.id,
    email: user.email,
    role: user.role.name,
  };

  const accessToken = jwtUtilis.createToken(
    jwtPayload,
    config.jwt_access_secret as string,
    config.jwt_access_expire_in as string,
  );

  const refreshToken = jwtUtilis.createToken(
    jwtPayload,
    config.jwt_refresh_secret as string,
    config.jwt_refresh_expire_in as string,
  );

  return {
    accessToken,
    refreshToken,
    user: {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role.name,
    },
  };
};

export const authService = {
  pendingRegisterUserIntoDB,
  verifyEmailAndCreateUserIntoDB,
  loginUserIntoDB,
  getMyProfileIntoDB,
  forgotPasswordIntoDB,
  resetPasswordIntoDB,
  googleLoginIntoDB,
};
