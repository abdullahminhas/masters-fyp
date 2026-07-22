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

export default function Home() {
  const CANCEL_WINDOW_MS = 5 * 60 * 1000; // 5 minutes
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [canCancel, setCanCancel] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await fetch("http://localhost:3002/");

        if (!response.ok) {
          throw new Error("Failed to fetch data");
        }

        const result = await response.json();
        setData(result);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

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

  if (loading) return <p>Loading...</p>;
  if (error) return <p>Error: {error}</p>;

  return (
    <React.Fragment>
      <div className="container mx-auto my-8 px-4 sm:px-0">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-8">
            <Card>
              <CardContent>
                <Table>
                  <TableCaption>A list of your recent invoices.</TableCaption>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-[100px]">Order ID</TableHead>
                      <TableHead>Payment Type</TableHead>
                      <TableHead>Items</TableHead>
                      <TableHead>Date & Time</TableHead>
                      <TableHead className="text-right">Amount</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {data.map((order) => (
                      <TableRow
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
              </CardContent>
            </Card>
          </div>
          <div className="lg:col-span-4">
            {selectedOrder && (
              <Card className="h-full">
                <CardHeader>
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <CardTitle className="text-xl">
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
                    {canCancel && (
                      <Button variant="destructive">Cancel Order</Button>
                    )}
                    <Button onClick={() => setSelectedOrder(null)}>
                      Close
                    </Button>
                  </section>
                </CardContent>
              </Card>
            )}
            {!selectedOrder && (
              <Card className="h-full">
                <CardContent className="flex h-full min-h-64 items-center justify-center py-12">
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
