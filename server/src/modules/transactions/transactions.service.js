const prisma = require("../../shared/lib/prisma");

const createHttpError = (status, message) => {
  const err = new Error(message);
  err.status = status;
  return err;
};

class TransactionService {
  async executeTransaction(typeId, { user_id, source_account_id, target_account_id, amount, ...rest }) {
    const numericAmount = Number(amount);

    return prisma.$transaction(async (tx) => {
      const updates = await this.applyBalanceChange(tx, typeId, {
        source_account_id,
        target_account_id,
        amount: numericAmount,
      });

      const transaction = await tx.transactions.create({
        data: {
          user_id,
          transaction_type_id: typeId,
          source_account_id: source_account_id || null,
          target_account_id: target_account_id || null,
          amount: numericAmount,
          ...rest,
        },
      });

      return { transaction, ...updates };
    });
  }

  async updateTransaction(transaction_id, { amount, source_account_id, target_account_id, transaction_type_id, ...rest }) {
    const numericAmount = Number(amount);

    return prisma.$transaction(async (tx) => {
      const oldTx = await tx.transactions.findUnique({ where: { transaction_id } });
      if (!oldTx) {
        throw createHttpError(404, `Transaction ${transaction_id} not found`);
      }

      // Reverse the old balance effect before applying the new one.
      await this.applyBalanceChange(tx, oldTx.transaction_type_id, oldTx, { reverse: true });

      const updates = await this.applyBalanceChange(tx, transaction_type_id, {
        source_account_id,
        target_account_id,
        amount: numericAmount,
      });

      const transaction = await tx.transactions.update({
        where: { transaction_id },
        data: {
          transaction_type_id,
          source_account_id: source_account_id || null,
          target_account_id: target_account_id || null,
          amount: numericAmount,
          ...rest,
        },
      });

      return { transaction, ...updates };
    });
  }

  async deleteTransaction(transaction_id) {
    return prisma.$transaction(async (tx) => {
      const transaction = await tx.transactions.findUnique({ where: { transaction_id } });
      if (!transaction) {
        throw createHttpError(404, `Transaction ${transaction_id} not found`);
      }

      await this.applyBalanceChange(tx, transaction.transaction_type_id, transaction, { reverse: true });

      const deletedTransaction = await tx.transactions.delete({ where: { transaction_id } });
      return { transaction: deletedTransaction };
    });
  }

  // Applies (or reverses) the balance changes for income (1), expense (2), or transfer (3).
  async applyBalanceChange(tx, typeId, { source_account_id, target_account_id, amount }, { reverse = false } = {}) {
    const numericAmount = Number(amount);
    const updates = {};

    const credit = (accountId) =>
      reverse ? this.decreaseBalance(tx, accountId, numericAmount) : this.increaseBalance(tx, accountId, numericAmount);
    const debit = (accountId) =>
      reverse ? this.increaseBalance(tx, accountId, numericAmount) : this.decreaseBalance(tx, accountId, numericAmount);

    if (typeId === 1) {
      updates.target_account = await credit(target_account_id);
    } else if (typeId === 2) {
      updates.source_account = await debit(source_account_id);
    } else if (typeId === 3) {
      updates.source_account = await debit(source_account_id);
      updates.target_account = await credit(target_account_id);
    }

    return updates;
  }

  async increaseBalance(tx, accountId, amount) {
    const account = await tx.accounts.findUnique({ where: { account_id: accountId } });
    if (!account) {
      throw createHttpError(404, `Account ${accountId} not found`);
    }

    return tx.accounts.update({
      where: { account_id: accountId },
      data: { balance: { increment: amount } },
    });
  }

  async decreaseBalance(tx, accountId, amount) {
    const account = await tx.accounts.findUnique({ where: { account_id: accountId } });
    if (!account) {
      throw createHttpError(404, `Account ${accountId} not found`);
    }

    if (Number(account.balance) - amount < 0) {
      throw createHttpError(400, `Insufficient balance in account ${account.account_name}`);
    }

    return tx.accounts.update({
      where: { account_id: accountId },
      data: { balance: { decrement: amount } },
    });
  }
}

module.exports = new TransactionService();
