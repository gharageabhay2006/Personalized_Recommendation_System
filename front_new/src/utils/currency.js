/**
 * Currency formatting utility
 * Formats prices to Indian Rupees (RS/₹)
 */

/**
 * Format price as Indian Rupees
 * @param {number|string} price - Price value
 * @param {boolean} showSymbol - Whether to show ₹ symbol (default: true)
 * @returns {string} Formatted price string
 */
export const formatPrice = (price, showSymbol = true) => {
  const numPrice = typeof price === 'number' ? price : parseFloat(price || 0);
  const formatted = numPrice.toFixed(2);
  return showSymbol ? `₹${formatted}` : formatted;
};

/**
 * Format price for display in cards/UI
 * @param {number|string} price - Price value
 * @returns {string} Formatted price with ₹ symbol
 */
export const formatPriceDisplay = (price) => {
  return formatPrice(price, true);
};

