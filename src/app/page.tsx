import { Dashboard } from "@/components/dashboard/Dashboard";
import { BudgetProvider } from "@/context/BudgetContext";

export default function Home() {
  return (
    <BudgetProvider>
      <Dashboard />
    </BudgetProvider>
  );
}
