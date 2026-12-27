const prisma = require("../../shared/lib/prisma");
const transactionService = require("./transactions.service");

const VALID_TYPE_IDS = [1, 2, 3];

const parseTransactionBody = (body) => {
  const {
    transaction_type_id,
    source_account_id,
    target_account_id,
    debt_id,
    category_id,
    amount,
    transaction_title,
    transaction_description,
    transaction_date,
  } = body;

  const typeId = Number(transaction_type_id);
  const numericAmount = Number(amount);

  if (!typeId || !amount || !transaction_date) {
    return { error: "Missing required fields" };
  }
  if (!VALID_TYPE_IDS.includes(typeId)) {
    return { error: "Enter a valid transaction type" };
  }
  if (!(numericAmount > 0)) {
    return { error: "Amount must be greater than 0" };
  }

  return {
    data: {
      transaction_type_id: typeId,
      source_account_id,
      target_account_id,
      debt_id,
      category_id,
      amount: numericAmount,
      transaction_title,
      transaction_description,
      transaction_date,
    },
  };
};

const handleError = (res, err) => {
  if (err.status) {
    return res.status(err.status).json({ error: err.message });
  }
  console.error(err);
  return res.status(500).json({ error: "Server error" });
};

// Create a new transaction
const createTransaction = async (req, res) => {
  const user_id = req.userInfo.user_id;
  const { data, error } = parseTransactionBody(req.body);
  if (error) {
    return res.status(400).json({ message: "Validation Failed!", error });
  }

  try {
    const { transaction_type_id, ...rest } = data;
    const result = await transactionService.executeTransaction(transaction_type_id, { user_id, ...rest });

    res.status(201).json({
      message: "Transaction Recorded!",
      ...result,
    });
  } catch (err) {
    handleError(res, err);
  }
};

// Update a transaction
const updateTransaction = async (req, res) => {
  const { transaction_id } = req.params;
  const { data, error } = parseTransactionBody(req.body);
  if (error) {
    return res.status(400).json({ message: "Validation Failed!", error });
  }

  try {
    const result = await transactionService.updateTransaction(transaction_id, data);

    res.status(200).json({
      message: "Transaction Updated!",
      ...result,
    });
  } catch (err) {
    handleError(res, err);
  }
};

// Delete a transaction
const deleteTransaction = async (req, res) => {
  const { transaction_id } = req.params;
  try {
    const result = await transactionService.deleteTransaction(transaction_id);

    res.status(200).json({
      message: "Transaction Deleted!",
      ...result,
    });
  } catch (err) {
    handleError(res, err);
  }
};

// Get all transactions for a user
const getTransactions = async (req, res) => {
  const user_id = req.userInfo.user_id;

  if (!user_id) {
    return res.status(400).json({
      message: "Validation Failed!",
      error: "user_id is required",
    });
  }

  try {
    const transactions = await prisma.transactions.findMany({
      where: { user_id },
      orderBy: { created_at: "desc" },
    });

    res.status(200).json({
      message: "Found transactions",
      transactions,
    });
  } catch (err) {
    handleError(res, err);
  }
};

// Get a transaction by ID
const getTransactionById = async (req, res) => {
  const { transaction_id } = req.params;
  try {
    const transaction = await prisma.transactions.findUnique({
      where: { transaction_id },
    });

    if (!transaction) {
      return res.status(404).json({ error: "Transaction not found" });
    }

    res.status(200).json({
      message: "Found transaction",
      transaction,
    });
  } catch (err) {
    handleError(res, err);
  }
};

module.exports = {
  createTransaction,
  getTransactions,
  getTransactionById,
  updateTransaction,
  deleteTransaction,
};
