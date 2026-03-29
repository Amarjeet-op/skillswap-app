import { db } from "../firebase/index";
import { doc, runTransaction } from "firebase/firestore";
import { Transaction as TcTransaction } from "../types/models";

/**
 * Handles atomic transfer of Time Credits (TC) between two users.
 * Uses Firestore transactions to ensure consistency.
 * 
 * @param payerId User ID of the sender
 * @param payeeId User ID of the receiver
 * @param amount Amount to transfer (positive integer)
 * @param sessionId The ID of the session the transaction relates to
 * @param description A brief description of the transfer
 * @returns The resulting transaction object if successful
 */
export async function executeTcTransfer(
  payerId: string,
  payeeId: string,
  amount: number,
  sessionId: string,
  description: string
): Promise<TcTransaction> {
  if (amount <= 0 || !Number.isInteger(amount)) {
    throw new Error("Invalid transfer amount. Must be a positive integer.");
  }

  const payerRef = doc(db, "users", payerId);
  const payeeRef = doc(db, "users", payeeId);
  const txRef = doc(db, "transactions"); // Create a new doc with auto-ID

  return await runTransaction(db, async (transaction) => {
    // 1. Read both user documents
    const payerDoc = await transaction.get(payerRef);
    const payeeDoc = await transaction.get(payeeRef);

    if (!payerDoc.exists()) {
      throw new Error(`Payer ${payerId} does not exist.`);
    }

    if (!payeeDoc.exists()) {
      throw new Error(`Payee ${payeeId} does not exist.`);
    }

    const payerData = payerDoc.data();
    const payeeData = payeeDoc.data();

    // 2. Validate payer balance
    const payerCurrentBalance = payerData.tcBalance || 0;
    if (payerCurrentBalance < amount) {
      throw new Error("Insufficient Time Credits.");
    }

    // 3. Write updates
    const newPayerBalance = payerCurrentBalance - amount;
    const newPayeeBalance = (payeeData.tcBalance || 0) + amount;

    transaction.update(payerRef, { tcBalance: newPayerBalance });
    transaction.update(payeeRef, { tcBalance: newPayeeBalance });

    // 4. Log the transaction
    const txData: TcTransaction = {
      id: txRef.id,
      sessionId,
      payerId,
      payeeId,
      amountTc: amount,
      description,
      status: "COMPLETED",
      createdAt: new Date(),
    };

    transaction.set(txRef, txData);

    return txData;
  });
}
