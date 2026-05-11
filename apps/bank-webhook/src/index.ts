import prisma from "@repo/db";
import express from "express";
const app = express();
const port = 3002;
import { Request, Response } from "express";

app.use(express.json());

app.get("/", (req: Request, res: Response) => {
  res.send("Hello World!");
});

app.post("/webhook", async (req: Request, res: Response) => {
  try {
    // Zod validation here
    // check if the request really came from hdfc webhook server using a webhook secret
    const paymentInfo = {
      token: req.body.token,
      userId: req.body.userIdentfier,
      amount: req.body.amount,
    };

    await prisma.$transaction([
      prisma.balance.update({
        where: {
          userId: paymentInfo.userId,
        },
        data: {
          amount: {
            increment: paymentInfo.amount,
          },
        },
      }),
      prisma.onRampTransaction.update({
        where: {
          token: paymentInfo.token,
        },
        data: {
          status: "SUCCESS",
        },
      }),
    ]);
    res.status(200).json({
      message: "Captured",
    });
  } catch (e: any) {
    res.status(411).json({
      message: "Error while processing webhook",
    });
  }
});

app.listen(port, () => {
  console.log(`Bank webhook listening at http://localhost:${port}`);
});
