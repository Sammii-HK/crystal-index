import { UserSession } from "../types/user";

export const checkSuperUser = (user: UserSession): boolean => {
  const owner = process.env.NEXT_PUBLIC_UNICORN_USER
  // Both sides can be undefined; that must not count as a match.
  return user.role === "unicorn" || (!!owner && user.email === owner)
};

export const getUserSubscription = (user: UserSession): string => {
  return user.role
};

export const checkSub1 = (user: UserSession): boolean => {
  return user.role === 'sub1' || user.role === 'unicorn'
};
