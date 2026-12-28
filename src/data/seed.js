/**
 * Clean production empty state factory.
 * Zero fake/test clients, pets, sales, products, staff, or branches.
 */
export function buildEmptyState() {
  return {
    version: 2,
    branches: [],
    staff: [],
    owners: [],
    pets: [],
    catalog: [],
    branchStock: {},
    commissionRules: [],
    encounters: [],
    sales: [],
    commissionPayouts: [],
    appointments: [],
    stockMovements: [],
    notifications: [],
    auditLogs: []
  };
}
