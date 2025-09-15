import { getMonthlyOrders } from "@/actions/orders";
import PageComponent from "./page-component";
import { getCategoryData } from "@/actions/categories";
import { getLatestUsers } from "@/actions/auth";

// CHANGED: avoid static caching so you always see fresh data in dev
export const dynamic = "force-dynamic";
export const revalidate = 0;

const AdminDashboard = async () => {
  // CHANGED: fetch in parallel for speed and to ensure all props are set
  const [monthlyOrders, categoryData, latestUsers] = await Promise.all([
    getMonthlyOrders(),
    getCategoryData(),
    getLatestUsers(), // always an array now
  ]);

  return (
    <PageComponent
      latestUsers={latestUsers}
      monthlyOrders={monthlyOrders}
      categoryData={categoryData}
    />
  );
};

export default AdminDashboard;
