import dayjs from "dayjs";

export function checkPermission(resourceId: string, action: string) {
  const permissions = localStorage.getItem("access-roles");
  const user: any = localStorage.getItem("user");
  const parsedUserData = JSON.parse(user);
  const requiredAction: string = action;
  let permittedAction: string = "";

  if (permissions) {
    const parsedPermissions = JSON.parse(permissions);
    parsedPermissions.access
      ? parsedPermissions.access.some(
          (permission: { resourceId: string; action: string }) => {
            if (
              permission.resourceId === resourceId &&
              permission.action === "full"
            ) {
              permittedAction = "full";
            } else if (
              permission.resourceId === resourceId &&
              permission.action === "readonly"
            ) {
              permittedAction = "readonly";
            }
          }
        )
      : parsedPermissions.some(
          (permission: { resourceId: string; action: string }) => {
            if (
              permission.resourceId === resourceId &&
              permission.action === "full"
            ) {
              permittedAction = "full";
            } else if (
              permission.resourceId === resourceId &&
              permission.action === "readonly"
            ) {
              permittedAction = "readonly";
            }
          }
        );

    if (permittedAction.length == 0) {
      return "noPermission";
    }

    if (requiredAction === "full" && permittedAction === "readonly") {
      return "readonly";
    } else {
      return "full";
    }
  }
  return "readonly";
}

export const DATE_FORMAT = process.env.NEXT_PUBLIC_DATE_FORMAT || "YYYY-MM-DD";
export const DATETIME_FORMAT = process.env.NEXT_PUBLIC_DATE_TIMEZONE_FORMAT || "YYYY-MM-DD HH:mm:ssZ[Z]";

export function dateFormat(getDate: any) {

  if (!getDate) {
    return "";
  }
  const formattedDate = dayjs(getDate).format(DATE_FORMAT);
  return formattedDate;
}


export function dateTimezoneFormat(getDate: any) {

  if (!getDate) {
    return "";
  }
  const formattedDate = dayjs(getDate).format(DATETIME_FORMAT);
  return formattedDate;
}

export const validatePhoneNumber = (phone: any) => {
  const phoneRegex = /^\+?((?:[0-9] ?){6,16}[0-9])$/;
  return phoneRegex.test(phone.replaceAll("-", "").trim());
};

export const validateEmail = (email: any) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email.trim());
};
