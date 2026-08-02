"use client";

import { ReactNode, useEffect, useState } from "react";
import Link from "next/link";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { LogOut, User as UserIcon, Sun, ShoppingCart, Star } from "lucide-react";
import { useAuthStore } from "@/stores/auth-store";
import { useLogout } from "@/hooks/core/https/useAuthQuery";
import { getInitials } from "@/lib/utils";

function Navbar() {
  const [mounted, setMounted] = useState(false);
  const {mutate:logout} = useLogout()
  
  useEffect(() => {
    setMounted(true);
  }, []);

  const user = useAuthStore((s) => s.user);

  if (!mounted) {
    return null; // or render a skeleton
  }

  return (
    <header className="sticky top-0 z-40 border-b border-[#E3DED2] bg-[#FFFCF7]/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6">
        <Link href="/" className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#F0A93C]">
            <Sun className="h-4 w-4 text-[#FFFCF7]" strokeWidth={2.5} />
          </span>
          <span className="text-[17px] font-semibold tracking-tight text-[#26313A]">
            Beamwash
          </span>
        </Link>

        <DropdownMenu>
          <DropdownMenuTrigger className="flex items-center gap-2 rounded-full outline-none ring-offset-2 focus-visible:ring-2 focus-visible:ring-[#F0A93C]">
            <Avatar className="h-8 w-8 border border-[#E3DED2]">
              <AvatarImage
                src={user?.avatarUrl ?? undefined}
                alt={user?.name ?? "User"}
              />

              <AvatarFallback className="bg-[#DCEEF5] text-xs font-semibold text-[#26313A]">
                {getInitials(user?.name)}
              </AvatarFallback>
            </Avatar>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            <DropdownMenuGroup>
              <DropdownMenuLabel>
                <p className="text-sm font-medium leading-none">
                  {user?.name ?? "Signed in"}
                </p>
                <p className="mt-1 text-xs font-normal text-muted-foreground truncate">
                  {user?.email ?? ""}
                </p>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem>
                <Link href="/carts" className="flex items-center gap-2">
                  <ShoppingCart className="h-4 w-4" />
                  Cart
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem>
                <Link href="/wishlists" className="flex items-center gap-2">
                  <Star className="h-4 w-4" />
                  Wish list
                </Link>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onClick={() => logout()} // Replace with your logout logic
                className="flex items-center gap-2 text-red-600 focus:text-red-600"
              >
                <LogOut className="h-4 w-4" />
                Log out
              </DropdownMenuItem>
            </DropdownMenuGroup>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-[#F6F4EE]">
      <Navbar />
      <main className="mx-auto max-w-7xl px-6 py-8">{children}</main>
    </div>
  );
}
