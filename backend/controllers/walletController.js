const { getWallets, getWalletsByAddress, getTransactions } = require('../config/store');
const ETH_ADDRESS_REGEX = /^0x[a-fA-F0-9]{40}$/;

/**
 * List all wallet balances.
 * Query params: address (filter by address), chainId
 */
function listWallets(req, res, next) {
  try {
    let wallets = getWallets();
    const { address, chainId } = req.query;

    if (address) {
      wallets = getWalletsByAddress(address);
    }

    if (chainId) {
      wallets = wallets.filter((w) => String(w.chainId) === String(chainId));
    }

    res.json({ success: true, data: wallets, count: wallets.length });
  } catch (err) {
    next(err);
  }
}

/**
 * List transactions for a specific wallet address.
 * - 400: invalid address format
 * - 404: wallet not found in mock dataset
 * - 200: wallet found, returns matching transactions (possibly empty array)
 */
function listWalletTransactions(req, res, next) {
  try {
    const rawAddress = req.params.address;
    const address = typeof rawAddress === 'string' ? rawAddress.trim() : '';

    if (!ETH_ADDRESS_REGEX.test(address)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid wallet address format. Expected 0x + 40 hex characters.',
        address: rawAddress,
      });
    }

    const walletMatches = getWalletsByAddress(address);
    if (walletMatches.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'Wallet address not found in available wallet records.',
        address,
      });
    }

    const normalized = address.toLowerCase();
    const transactions = getTransactions().filter(
      (tx) => tx.from.toLowerCase() === normalized || tx.to.toLowerCase() === normalized
    );

    if (transactions.length === 0) {
      return res.status(200).json({
        success: true,
        data: [],
        count: 0,
        address,
        message: 'Wallet exists, but no transactions matched this address.',
      });
    }

    res.json({
      success: true,
      data: transactions,
      count: transactions.length,
      address,
    });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  listWallets,
  listWalletTransactions,
};
