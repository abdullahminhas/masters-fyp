"use client";
import React, { useEffect, useState } from "react";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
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
import { Button } from "@/components/ui/button";
import { ArrowLeft, Search, CalendarIcon } from "lucide-react";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
  InputGroupText,
  InputGroupTextarea,
} from "@/components/ui/input-group";
import { Calendar } from "@/components/ui/calendar";
import { Field, FieldLabel } from "@/components/ui/field";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { format, isSameDay, isToday } from "date-fns";
import { toast } from "sonner";
import CPagination from "@/components/pagination";
import { Spinner } from "@/components/ui/spinner";
import Link from "next/link";

export default function Home() {
  const CANCEL_WINDOW_MS = 5 * 60 * 1000; // 5 minutes
  const [data, setData] = useState([]);
  const [filteredData, setFilteredData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [canCancel, setCanCancel] = useState(false);
  const [search, setSearch] = useState("");
  const [date, setDate] = useState(() => {
    const today = new Date();
    return {
      from: today,
      to: today,
    };
  });
  const [itemsToShow, setItemsToShow] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const onPageChange = (page) => {
    setCurrentPage(page);
  };
  const ITEMS_PER_PAGE = 10;
  const totalItems = filteredData.length; // Total number of items
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const endIndex = Math.min(startIndex + ITEMS_PER_PAGE, totalItems);

  useEffect(() => {
    setTotalPages(Math.ceil(totalItems / ITEMS_PER_PAGE));
    setItemsToShow([...filteredData].slice(startIndex, endIndex));
  }, [startIndex, endIndex, filteredData]);

  useEffect(() => {
    setSelectedOrder(itemsToShow[0] || null);
  }, [itemsToShow]);

  useEffect(() => {
    const fetchData = async () => {
      const cookies = document.cookie;
      const token = cookies
        .split("; ")
        .find((row) => row.startsWith("token="))
        ?.split("=")[1];
      console.log("Token from cookies:", token);
      try {
        const response = await fetch("http://localhost:3002/", {
          method: "GET",
          credentials: "include",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        });

        if (!response.ok) {
          toast.error("Failed to fetch data", {
            position: "bottom-center",
          });
          document.cookie = "token=; Max-Age=0; path=/";
          // Redirect to login
          window.location.href = "/login";
        }

        const result = await response.json();
        setData(result);
        console.log("Fetched data:", result);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  useEffect(() => {
    const filtered = Array.isArray(data)
      ? data.filter((order) => {
          // Search filter
          const matchesSearch =
            `ORD-${order.orderNumber}`
              .toLowerCase()
              .includes(search.toLowerCase()) ||
            order.paymentType.toLowerCase().includes(search.toLowerCase());

          // Date filter
          let matchesDate = true;

          if (date?.from) {
            const orderDate = new Date(order.createdAt);

            const from = new Date(date.from);
            from.setHours(0, 0, 0, 0);

            const to = date.to ? new Date(date.to) : new Date(date.from);
            to.setHours(23, 59, 59, 999);

            matchesDate = orderDate >= from && orderDate <= to;
          }

          return matchesSearch && matchesDate;
        })
      : [];

    setFilteredData(filtered);
  }, [data, search, date]);

  useEffect(() => {
    if (!selectedOrder?.createdAt) {
      setCanCancel(false);
      return;
    }

    const checkCanCancel = () => {
      const createdAt = new Date(selectedOrder.createdAt).getTime();
      setCanCancel(Date.now() - createdAt < CANCEL_WINDOW_MS);
    };

    // Initial check
    checkCanCancel();

    // Update every second
    const interval = setInterval(checkCanCancel, 1000);

    return () => clearInterval(interval);
  }, [selectedOrder]);

  function formatDate(date) {
    return new Date(date).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  }

  function formatTime(date) {
    return new Date(date).toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
      hour12: false, // Set to false if you want 24-hour time
    });
  }

  function formatDateRangeLabel(DateRange) {
    if (!date?.from) {
      return <span>Pick a date</span>;
    }

    if (date.to && !isSameDay(date.from, date.to)) {
      return (
        <>
          {format(date.from, "LLL dd, y")} - {format(date.to, "LLL dd, y")}
        </>
      );
    }

    if (isToday(date.from)) {
      return <>Today ({format(date.from, "LLL dd, y")})</>;
    }

    return format(date.from, "LLL dd, y");
  }

  if (loading)
    return (
      <div className="w-full h-screen flex items-center justify-center">
        <Spinner />
      </div>
    );
  if (error)
    return (
      <div className="flex min-h-[100dvh] flex-col items-center justify-center bg-background px-4 py-12 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-md text-center">
          <div className="mx-auto h-12 w-12 text-primary" />
          <h1 className="mt-4 text-6xl font-bold tracking-tight text-foreground sm:text-7xl">
            Something went wrong
          </h1>
          <p className="mt-4 text-lg text-muted-foreground">
            Oops, it looks like we're having trouble loading this page.
          </p>
          <div className="mt-6">
            <Link
              href="/"
              className="inline-flex items-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground shadow-sm transition-colors hover:bg-primary/90 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2"
            >
              Go to Homepage
            </Link>
          </div>
        </div>
      </div>
    );

  return (
    <React.Fragment>
      <div className="container mx-auto my-8 px-4 sm:px-0">
        <div className="mb-6 flex items-center gap-6">
          <Button
            size="icon"
            variant="secondary"
            onClick={() => window.history.back()}
          >
            <ArrowLeft />
          </Button>
          <InputGroup className="flex-3">
            <InputGroupInput
              placeholder="Search..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />

            <InputGroupAddon>
              <Search />
            </InputGroupAddon>

            <InputGroupAddon align="inline-end">
              {search && <>{filteredData.length} results</>}
            </InputGroupAddon>
          </InputGroup>
          <Field className="flex-1 min-w-60">
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  id="date-picker-range"
                  className="justify-start px-2.5 font-normal"
                >
                  <CalendarIcon />
                  {formatDateRangeLabel(date)}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="end">
                <Calendar
                  mode="range"
                  defaultMonth={date?.from}
                  selected={date}
                  onSelect={setDate}
                  numberOfMonths={2}
                  disabled={{ after: new Date() }}
                  endMonth={new Date()}
                />
              </PopoverContent>
            </Popover>
          </Field>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-8">
            <div className="flex w-full gap-6 mb-6">
              <Card className="flex-1">
                <CardContent className="flex items-center justify-between gap-2">
                  <div className="text-md font-semibold">Total Orders</div>
                  {filteredData.length}
                </CardContent>
              </Card>

              <Card className="flex-1">
                <CardContent className="flex items-center justify-between gap-2">
                  <div className="text-md font-semibold">Total Revenue</div>Rs.
                  {filteredData
                    .reduce(
                      (orderTotal, order) =>
                        orderTotal +
                        order.items.reduce(
                          (itemTotal, item) =>
                            itemTotal + item.qty * item.price,
                          0,
                        ),
                      0,
                    )
                    .toLocaleString()}
                </CardContent>
              </Card>
              <Card className="flex-1">
                <CardContent className="flex items-center justify-between gap-2">
                  <div className="text-md font-semibold">Cancelled Orders</div>
                  {
                    filteredData.filter(
                      (order) => order.orderStatus === "cancelled",
                    ).length
                  }
                </CardContent>
              </Card>
            </div>
            <Card className="h-[calc(100vh-200px)]">
              <CardContent className="flex h-full flex-col justify-between">
                <Table>
                  <TableCaption>
                    {filteredData.length === 0 ? (
                      date.from?.toDateString() ===
                      new Date().toDateString() ? (
                        <p>No orders today. Start by adding orders.</p>
                      ) : (
                        <p>No orders found.</p>
                      )
                    ) : (
                      <p>A list of your recent invoices.</p>
                    )}
                  </TableCaption>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-[100px] font-bold">
                        Order ID
                      </TableHead>
                      <TableHead className="font-bold">Payment Type</TableHead>
                      <TableHead className="font-bold">Items</TableHead>
                      <TableHead className="font-bold">Date & Time</TableHead>
                      <TableHead className="text-right font-bold">
                        Amount
                      </TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {itemsToShow.map((order) => (
                      <TableRow
                        className={
                          order.orderStatus === "cancelled"
                            ? `text-destructive`
                            : ``
                        }
                        key={order._id}
                        onClick={() => setSelectedOrder(order)}
                      >
                        <TableCell className="font-medium">
                          ORD-{order.orderNumber}
                        </TableCell>
                        <TableCell className="capitalize">
                          {order.paymentType}
                        </TableCell>
                        <TableCell>
                          {order.items.reduce((sum, item) => sum + item.qty, 0)}{" "}
                          items
                        </TableCell>
                        <TableCell>
                          {/* {new Date(order.createdAt).toLocaleString("en-GB", {
                            day: "2-digit",
                            month: "short",
                            year: "numeric",
                            hour: "2-digit",
                            minute: "2-digit",
                          })} */}
                          {formatDate(order.createdAt)},{" "}
                          {formatTime(order.createdAt)}
                        </TableCell>
                        <TableCell className="text-right">
                          Rs.
                          {order.items
                            .reduce(
                              (total, item) => total + item.price * item.qty,
                              0,
                            )
                            .toLocaleString()}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
                {!!itemsToShow.length && (
                  <CPagination
                    totalPages={totalPages}
                    currentPage={currentPage}
                    onPageChange={onPageChange}
                  />
                )}
              </CardContent>
            </Card>
          </div>
          <div className="lg:col-span-4 self-start">
            {selectedOrder && (
              <Card className="h-full">
                <CardHeader>
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <CardTitle
                        className={
                          selectedOrder.orderStatus === "cancelled"
                            ? ` text-xl text-destructive`
                            : `text-xl`
                        }
                      >
                        ORD-{selectedOrder.orderNumber}
                      </CardTitle>
                      <CardDescription>
                        Placed on {formatDate(selectedOrder.createdAt)} at{" "}
                        {formatTime(selectedOrder.createdAt)}
                      </CardDescription>
                    </div>
                    <Badge className="capitalize">
                      {selectedOrder.paymentType}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="flex flex-col gap-6">
                  {/* <section className="flex flex-col gap-1">
                    <h3 className="text-sm font-medium">Customer</h3>
                    <p className="text-sm text-foreground">{order.customer}</p>
                    <p className="text-sm text-muted-foreground">
                      {order.email}
                    </p>
                  </section> */}

                  <Separator />

                  <section className="flex flex-col gap-3">
                    <h3 className="text-sm font-medium">Items</h3>
                    <ul className="flex flex-col gap-3">
                      {selectedOrder.items.map((item) => (
                        <li
                          key={item.name}
                          className="flex items-center justify-between gap-4"
                        >
                          <div className="flex flex-col">
                            <span className="text-sm text-foreground bold">
                              {item.name}
                            </span>
                            <span className="text-xs text-muted-foreground">
                              Qty {item.qty}
                            </span>
                          </div>
                          <span className="text-sm tabular-nums text-foreground">
                            Rs. {(item.qty * item.price).toLocaleString()}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </section>

                  <Separator />

                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">Total</span>
                    <span className="text-base font-semibold tabular-nums">
                      Rs.{" "}
                      {selectedOrder.items
                        .reduce(
                          (total, item) => total + item.price * item.qty,
                          0,
                        )
                        .toLocaleString()}
                    </span>
                  </div>

                  <Separator />

                  <section className="flex flex-col gap-4">
                    {canCancel && selectedOrder.orderStatus !== "cancelled" && (
                      <Button
                        variant="destructive"
                        onClick={async () => {
                          try {
                            const cookies = document.cookie;
                            const token = cookies
                              .split("; ")
                              .find((row) => row.startsWith("token="))
                              ?.split("=")[1];
                            const response = await fetch(
                              `http://localhost:3002/cancel/order/${selectedOrder.orderNumber}`,
                              {
                                method: "PUT",
                                credentials: "include",
                                headers: {
                                  "Content-Type": "application/json",
                                  Authorization: `Bearer ${token}`,
                                },
                              },
                            );

                            const data = await response.json();

                            if (data.success) {
                              setSelectedOrder((prev) => ({
                                ...prev,
                                orderStatus: "cancelled",
                              }));
                              setData((prev) =>
                                prev.map((order) =>
                                  order.orderNumber ===
                                  selectedOrder.orderNumber
                                    ? { ...order, orderStatus: "cancelled" }
                                    : order,
                                ),
                              );
                              toast.success("Order cancelled", {
                                position: "bottom-center",
                              });
                            } else {
                              toast.error(data.message, {
                                position: "bottom-center",
                              });
                            }
                          } catch (error) {
                            console.error("Error cancelling order:", error);
                            toast.error("Failed to cancel order", {
                              position: "bottom-center",
                            });
                            document.cookie = "token=; Max-Age=0; path=/";
                            // Redirect to login
                            window.location.href = "/login";
                          }
                        }}
                      >
                        Cancel Order
                      </Button>
                    )}
                    <Button onClick={() => setSelectedOrder(null)}>
                      Close
                    </Button>
                  </section>
                </CardContent>
              </Card>
            )}
            {!selectedOrder && (
              <Card className="h-fit">
                <CardContent className="flex h-fit min-h-64 items-center justify-center py-12">
                  <p className="text-sm text-muted-foreground text-balance text-center">
                    Select an order from the table to view its details.
                  </p>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    </React.Fragment>
  );
}
