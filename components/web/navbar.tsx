"use client";

import Link from "next/link";
import { buttonVariants } from "../ui/button";
import { ThemeToggle } from "./theme-toggle";
import { useConvexAuth } from "convex/react";
import { Button } from "@base-ui/react/button";
import { authClient } from "@/lib/auth-client";
import { toast } from "../ui/toast";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { Loader2 } from "lucide-react";

export const Navbar = () => {
  const { isAuthenticated, isLoading } = useConvexAuth();
  const [isPending, startTransition] = useTransition();
  const router = useRouter();
  return (
    <nav className="w-full py-5 flex items-center justify-between">
      <div className="flex items-center gap-8">
        <Link href="/">
          <h1 className="text-3xl font-bold">
            Next<span className="text-primary">Pro</span>
          </h1>
        </Link>

        <div className="flex items-center gap-2">
          <Link
            className={buttonVariants({
              variant: "ghost",
            })}
            href="/"
          >
            Home
          </Link>
          <Link
            className={buttonVariants({
              variant: "ghost",
            })}
            href="/blog"
          >
            Blog
          </Link>
          <Link
            className={buttonVariants({
              variant: "ghost",
            })}
            href="/create"
          >
            Create
          </Link>
        </div>
      </div>
      <div className="flex items-center gap-2">
        {isLoading ? <Loader2 className="size-4 animate-spin" /> : isAuthenticated ? (
          <Button
            className={buttonVariants()}
            disabled={isPending}
            onClick={() => {
              startTransition(() => {
                authClient.signOut({
                  fetchOptions: {
                    onSuccess: () => {
                      toast.add({
                        type: "success",
                        description: "Logged out successfully",
                      });
                      router.push("/");
                    },
                    onError: (err) => {
                      toast.add({
                        type: "error",
                        description: err.error.message,
                      });
                    },
                  },
                });
              });
            }}
          >
            {isPending ? <Loader2 className="size-4 animate-spin" /> : "Logout"}
          </Button>
        ) : (
          <>
            <Link className={buttonVariants()} href="/auth/sign-up">
              Sign up
            </Link>
            <Link
              className={buttonVariants({ variant: "outline" })}
              href="/auth/login"
            >
              Login
            </Link>
          </>
        )}
        <ThemeToggle />
      </div>
    </nav>
  );
};
