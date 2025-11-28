/* eslint-disable react-hooks/set-state-in-effect */
/* eslint-disable @typescript-eslint/no-unused-expressions */
// Your components/Provider.tsx file

"use client";
import { UserDetailContext } from "@/context/UserDetailContext";
import { useUser } from "@clerk/nextjs";
import axios from "axios";
import React, { useEffect, useState } from "react";

const Provider = ({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) => {
  const [userDetails, setUserDetails] = useState<any>();

  useEffect(() => {
    fetch("/api/test")
      .then((res) => res.json())
      .then((data) => console.log(data));
  }, []);

  const CeatenNewUser = async () => {
    try {
      const result = await axios.post("/api/users", {});
      setUserDetails(result.data?.user);
      console.log("user result", result.data);
    } catch (err) {
      console.error("Error creating user:", err);
    }
  };

  const { user } = useUser();
  useEffect(() => {
    user && CeatenNewUser();
  }, [user]);

  return (
    <div>
      <UserDetailContext.Provider value={{ userDetails, setUserDetails }}>
        {children}
      </UserDetailContext.Provider>
    </div>
  );
};

export default Provider;
