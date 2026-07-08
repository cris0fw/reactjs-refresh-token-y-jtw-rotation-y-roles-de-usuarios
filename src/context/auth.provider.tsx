import { type ReactNode, useState } from "react";
import { GlobalContext } from "./auth.context";
import { type Auth } from "./auth.context";

interface GlobalProps {
  children: ReactNode;
}

export const GlobalProvider = ({ children }: GlobalProps) => {
  const [auth, setAuth] = useState<Auth | undefined>(undefined);
  const [persist, setPersist] = useState<boolean>(
    JSON.parse(localStorage.getItem("persist") ?? "false"),
  );

  // console.log("provider render", auth);

  return (
    <GlobalContext.Provider value={{ auth, setAuth, persist, setPersist }}>
      {children}
    </GlobalContext.Provider>
  );
};
