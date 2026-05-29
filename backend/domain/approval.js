function getApprovalRoute(amount) {
  const n = Number(amount);
  if (n >= 100000) {
    return '3-stage';
  }
  return '1-stage';
}

module.exports = { getApprovalRoute };
