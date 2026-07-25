"use client";
import { useState, useEffect } from "react";
import Image from "next/image";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
  InputGroupText,
  InputGroupTextarea,
} from "@/components/ui/input-group";
import {
  Search,
  Trash2,
  Minus,
  PackageOpen,
  Plus,
  CircleX,
  ArrowRight,
  CreditCard,
  Banknote,
  Boxes,
  DivideIcon,
  LogOut,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import menu from "@/data/menu.json";
import React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function Home() {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [selectedCookies, setSelectedCookies] = useState([]);
  const [paymentMethod, setPaymentMethod] = useState("");

  useEffect(() => {
    console.log("Selected Cookies:", selectedCookies);
  }, [selectedCookies]);

  return (
    <React.Fragment>
      <div className="container mx-auto my-8 px-4 sm:px-0">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-8">
            <InputGroup className="flex-1">
              <InputGroupInput
                placeholder="Search..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />

              <InputGroupAddon>
                <Search />
              </InputGroupAddon>

              <InputGroupAddon align="inline-end">
                {search && (
                  <>
                    {
                      menu.filter((cookie) =>
                        cookie.name
                          .toLowerCase()
                          .includes(search.toLowerCase()),
                      ).length
                    }{" "}
                    results
                  </>
                )}
              </InputGroupAddon>
            </InputGroup>
            <div>
              <div className="grid grid-cols-2 gap-4 py-1 mt-4 sm:grid-cols-3 lg:grid-cols-4">
                {menu
                  .filter((cookie) =>
                    cookie.name.toLowerCase().includes(search.toLowerCase()),
                  )
                  .map((cookie) => (
                    <Card
                      className="cursor-pointer overflow-hidden py-0"
                      key={cookie.id}
                      title={`${cookie.name}, Rs. ${cookie.price}`}
                      onClick={() =>
                        setSelectedCookies((prev) => {
                          const existing = prev.find(
                            (item) => item.id === cookie.id,
                          );

                          if (existing) {
                            return prev.map((item) =>
                              item.id === cookie.id
                                ? { ...item, qty: (item.qty || 1) + 1 }
                                : item,
                            );
                          }

                          return [...prev, { ...cookie, qty: 1 }];
                        })
                      }
                    >
                      <div className="aspect-square max-h-15 w-full sm:max-h-none">
                        <img
                          src={cookie.image}
                          alt={cookie.name}
                          className="h-full w-full object-cover"
                        />
                      </div>

                      <CardHeader className="flex min-w-0 flex-col gap-1">
                        <CardTitle
                          className="w-full min-w-0 truncate"
                          title={cookie.name}
                        >
                          {cookie.name}
                        </CardTitle>
                        <div className="mb-2 flex w-full items-center justify-between">
                          <CardDescription>Rs. {cookie.price}</CardDescription>
                          <CardAction className="">
                            <Button variant="outline" size="icon">
                              +
                            </Button>
                          </CardAction>
                        </div>
                      </CardHeader>
                    </Card>
                  ))}
              </div>
            </div>
          </div>
          <div className="lg:col-span-4 h-[calc(100vh-4rem)]">
            <Card className="h-full flex-col bg-secondary">
              <CardHeader className="flex items-center justify-between">
                <CardTitle className="leading-7">Current Order</CardTitle>
                <CardAction className="flex items-center gap-x-1.5">
                  {selectedCookies.length > 0 && (
                    <Badge variant="outline" className="bg-card">
                      {selectedCookies.reduce((sum, item) => sum + item.qty, 0)}{" "}
                      Items
                    </Badge>
                  )}
                  {selectedCookies.length > 0 && (
                    <Button
                      variant="destructive"
                      size="icon-sm"
                      onClick={() => setSelectedCookies([])}
                    >
                      <Trash2 />
                    </Button>
                  )}
                </CardAction>
              </CardHeader>
              <CardContent className="flex flex-1 flex-col overflow-hidden">
                <Separator className="mb-1.5" />
                <div className="mb-2.5 min-h-0 flex-1 ">
                  <div className="flex flex-col gap-y-3">
                    {selectedCookies.length === 0 ? (
                      <div className="mt-4 flex flex-col items-center gap-y-3.5 rounded-lg border border-dashed bg-card p-5 dark:bg-accent">
                        <div className="rounded-full bg-primary p-4">
                          <PackageOpen className="size-8 text-primary-foreground" />
                        </div>
                        <div className="text-center text-sm text-muted-foreground">
                          Click on the products to add.
                        </div>
                      </div>
                    ) : (
                      selectedCookies.map((cookie, index) => (
                        <Card
                          className="rounded-none! bg-transparent p-0 ring-0"
                          key={index}
                        >
                          <CardContent className="flex justify-between p-0">
                            <div className="flex basis-[40%]">
                              {/* <img
                            src="/classic.png"
                            className="h-[66px] w-[67px] rounded-lg"
                          /> */}
                              <div className="flex h-full flex-col justify-evenly gap-y-1.5">
                                <div className="text-sm font-semibold">
                                  {cookie.name}
                                </div>
                                <small className="text-sm leading-none font-medium text-muted-foreground">
                                  Rs. {cookie.price}
                                </small>
                              </div>
                            </div>
                            <div className="flex basis-[30%] items-center justify-between">
                              <Button
                                variant="outline"
                                size="icon-xs"
                                onClick={() =>
                                  setSelectedCookies((prev) =>
                                    prev.map((item) =>
                                      item.id === cookie.id
                                        ? {
                                            ...item,
                                            qty: Math.max(
                                              1,
                                              Number(item.qty) - 1,
                                            ),
                                          }
                                        : item,
                                    ),
                                  )
                                }
                              >
                                <Minus />
                              </Button>
                              <span>{cookie.qty}</span>
                              <Button
                                variant="outline"
                                size="icon-xs"
                                onClick={() =>
                                  setSelectedCookies((prev) =>
                                    prev.map((item) =>
                                      item.id === cookie.id
                                        ? { ...item, qty: (item.qty || 1) + 1 }
                                        : item,
                                    ),
                                  )
                                }
                              >
                                <Plus />
                              </Button>
                            </div>
                            <div className="flex basis-[25%] items-center gap-x-1">
                              <div className="text-sm font-semibold">
                                Rs.{" "}
                                {(cookie.qty * cookie.price).toLocaleString()}
                              </div>

                              <Button
                                size="icon-xs"
                                variant="outline"
                                className="border-0 !bg-transparent text-destructive"
                                onClick={() =>
                                  setSelectedCookies((prev) =>
                                    prev.filter(
                                      (item) => item.id !== cookie.id,
                                    ),
                                  )
                                }
                              >
                                <CircleX />
                              </Button>
                            </div>
                          </CardContent>
                        </Card>
                      ))
                    )}
                  </div>
                </div>
                <div className="flex flex-col gap-3.5">
                  <Card>
                    <CardContent className="flex flex-col gap-2">
                      <div className="flex justify-between">
                        <small className="text-xs leading-none font-semibold text-muted-foreground">
                          Subtotal
                        </small>
                        <small className="text-xs leading-none font-medium">
                          Rs.{" "}
                          {selectedCookies
                            .reduce((t, item) => t + item.price * item.qty, 0)
                            .toLocaleString()}
                        </small>
                      </div>
                      {/* <div className="flex justify-between">
                      <small className="text-xs leading-none font-semibold text-muted-foreground">
                        Discount
                      </small>
                      <small className="text-xs leading-none font-medium">
                        Rs. 0
                      </small>
                    </div> */}
                      <div className="flex justify-between">
                        <small className="text-xs leading-none font-semibold text-muted-foreground">
                          Tax
                        </small>
                        <small className="text-xs leading-none font-medium">
                          Rs. 0
                        </small>
                      </div>
                      <Separator />
                      <div className="flex justify-between">
                        {/* for now */}
                        <h4 className="scroll-m-20 text-base font-bold tracking-tight">
                          Total
                        </h4>
                        <h4 className="scroll-m-20 text-base font-bold tracking-tight">
                          Rs.{" "}
                          {selectedCookies
                            .reduce((t, item) => t + item.price * item.qty, 0)
                            .toLocaleString()}
                        </h4>
                      </div>
                    </CardContent>
                  </Card>
                  <Button
                    className="flex w-full flex-row justify-between px-3 py-7"
                    variant="cravie"
                    onClick={async () => {
                      if (!paymentMethod) {
                        toast.warning(
                          "Please select a payment method before proceeding to checkout.",
                          { position: "bottom-center" },
                        );
                        return;
                      }

                      const updatedItems = {
                        paymentType: paymentMethod,
                        items: selectedCookies,
                      };

                      try {
                        const cookies = document.cookie;
                        const token = cookies
                          .split("; ")
                          .find((row) => row.startsWith("token="))
                          ?.split("=")[1];
                        const response = await fetch(
                          "http://localhost:3002/new/order",
                          {
                            method: "POST",
                            credentials: "include",
                            headers: {
                              "Content-Type": "application/json",
                              Authorization: `Bearer ${token}`,
                            },
                            body: JSON.stringify(updatedItems),
                          },
                        );

                        if (!response.ok) {
                          toast.error("Failed to create order", {
                            position: "bottom-center",
                          });
                          document.cookie = "token=; Max-Age=0; path=/";
                          // Redirect to login
                          window.location.href = "/login";
                        }

                        const data = await response.json();

                        console.log("Order created:", data);

                        toast.success("Order placed successfully!", {
                          position: "bottom-center",
                        });
                        setSelectedCookies([]);
                        setPaymentMethod("");
                      } catch (error) {
                        console.error("Order error:", error);

                        toast.error("Failed to place order.", {
                          position: "bottom-center",
                        });
                      }
                    }}
                  >
                    <div className="text-lg font-semibold">Checkout</div>
                    <div className="flex items-center gap-1.5">
                      Rs.{" "}
                      {selectedCookies
                        .reduce((t, item) => t + item.price * item.qty, 0)
                        .toLocaleString()}
                      <ArrowRight strokeWidth={3} />
                    </div>
                  </Button>
                  <ToggleGroup
                    variant="outline"
                    type="single"
                    className="flex w-full"
                    spacing={4}
                    value={paymentMethod}
                    onValueChange={(value) => {
                      if (value) setPaymentMethod(value);
                    }}
                  >
                    <ToggleGroupItem
                      value="card"
                      className="flex-1 bg-card py-5 data-[state=on]:bg-primary data-[state=on]:text-primary-foreground"
                    >
                      <CreditCard />
                      Card
                    </ToggleGroupItem>
                    <ToggleGroupItem
                      value="cash"
                      className="flex-1 bg-card py-5 data-[state=on]:bg-primary data-[state=on]:text-primary-foreground"
                    >
                      <Banknote />
                      Cash
                    </ToggleGroupItem>
                  </ToggleGroup>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
      <div
        onClick={() => {
          document.cookie = "token=; Max-Age=0; path=/";
          router.push("/");
        }}
        title="Logout"
        className="absolute bg-[url('/liquid-bg.png')] size-8 flex justify-center items-center rounded-full bottom-22 right-[3.35%] cursor-pointer"
      >
        <LogOut className="text-primary-foreground size-4" />
      </div>
      <Link
        href="/orders"
        title="All Orders"
        className="absolute bg-[url('/liquid-bg.png')] size-12 flex justify-center items-center rounded-full bottom-8 right-10 cursor-pointer"
      >
        <Boxes className="text-primary-foreground" />
      </Link>
    </React.Fragment>
  );
}
