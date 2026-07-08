import { createContext, useContext } from "react";

export type Auth = {
  username: string;
  accessToken: string;
};

interface AuthType {
  auth: Auth | undefined;
  setAuth: React.Dispatch<React.SetStateAction<Auth | undefined>>;
  persist: boolean;
  setPersist: React.Dispatch<React.SetStateAction<boolean>>;
}

export const GlobalContext = createContext<AuthType | undefined>(undefined);

export const useGlobalContext = () => {
  const context = useContext(GlobalContext);

  if (context === undefined) {
    throw new Error(
      "GlobalContext must be used within a GlobalContextProvider",
    );
  }

  return context;
};
