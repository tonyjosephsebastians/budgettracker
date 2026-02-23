import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Dashboard } from "@/components/dashboard/Dashboard";
import { BudgetProvider } from "@/context/BudgetContext";
import { STORAGE_KEY } from "@/lib/constants";

vi.mock("react-chartjs-2", () => ({
  Doughnut: () => <div data-testid="doughnut-chart" />,
  Line: () => <div data-testid="line-chart" />,
}));

function renderDashboard() {
  return render(
    <BudgetProvider>
      <Dashboard />
    </BudgetProvider>,
  );
}

function readBlobAsText(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(reader.error);
    reader.onload = () => resolve(String(reader.result ?? ""));
    reader.readAsText(blob);
  });
}

async function addExpense(name: string, amount: string) {
  const user = userEvent.setup();
  await user.type(screen.getByLabelText("Expense name"), name);
  await user.type(screen.getByLabelText("Expense amount"), amount);
  await user.click(screen.getByRole("button", { name: "Add Expense" }));
}

async function setBudget(amount: string) {
  const user = userEvent.setup();
  await user.clear(screen.getByLabelText("Budget amount"));
  await user.type(screen.getByLabelText("Budget amount"), amount);
  await user.click(screen.getByRole("button", { name: "Save Budget" }));
}

describe("Dashboard integration", () => {
  beforeEach(() => {
    window.localStorage.clear();
    document.documentElement.dataset.theme = "light";
    vi.spyOn(window, "confirm").mockReturnValue(true);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("adds, edits, and deletes expenses while updating summary", async () => {
    const user = userEvent.setup();
    renderDashboard();

    await setBudget("100");
    await addExpense("Lunch", "20");

    await waitFor(() => expect(screen.getByTestId("summary-spent")).toHaveTextContent("$20.00"));
    expect(screen.getByText("Lunch")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Edit" }));
    const amountInput = screen.getByLabelText("Edit amount for Lunch");
    await user.clear(amountInput);
    await user.type(amountInput, "35");
    await user.click(screen.getByRole("button", { name: "Save" }));

    await waitFor(() => expect(screen.getByTestId("summary-spent")).toHaveTextContent("$35.00"));

    await user.click(screen.getByRole("button", { name: "Delete Lunch" }));
    await waitFor(() => expect(screen.queryByText("Lunch")).not.toBeInTheDocument());
    await waitFor(() => expect(screen.getByTestId("summary-spent")).toHaveTextContent("$0.00"));
  });

  it("shows overspend warning when expenses exceed budget", async () => {
    renderDashboard();
    await setBudget("10");
    await addExpense("Taxi", "25");

    await waitFor(() => expect(screen.getByText("Overspent")).toBeInTheDocument());
    await waitFor(() => expect(screen.getByTestId("summary-remaining")).toHaveTextContent("-$15.00"));
  });

  it("isolates data by month", async () => {
    renderDashboard();
    await setBudget("50");
    await addExpense("Groceries", "18");
    await waitFor(() => expect(screen.getByText("Groceries")).toBeInTheDocument());

    fireEvent.change(screen.getByLabelText("Select month"), {
      target: { value: "2026-03" },
    });

    await waitFor(() => expect(screen.queryByText("Groceries")).not.toBeInTheDocument());
    await waitFor(() => expect(screen.getByTestId("summary-spent")).toHaveTextContent("$0.00"));
  });

  it("persists theme setting in localStorage and restores on remount", async () => {
    const user = userEvent.setup();
    const rendered = renderDashboard();

    await user.click(screen.getByText("Dark Mode"));

    await waitFor(() => {
      const persisted = window.localStorage.getItem(STORAGE_KEY) ?? "";
      expect(persisted).toContain('"theme":"dark"');
    });

    rendered.unmount();
    renderDashboard();

    await waitFor(() => expect(document.documentElement.dataset.theme).toBe("dark"));
    expect(screen.getByText("Light Mode")).toBeInTheDocument();
  });

  it("exports CSV with required columns and expense content", async () => {
    const user = userEvent.setup();
    const clickSpy = vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(() => {});
    const createObjectURLMock = vi.fn(() => "blob:mock-url");
    const revokeObjectURLMock = vi.fn();
    Object.defineProperty(URL, "createObjectURL", {
      configurable: true,
      writable: true,
      value: createObjectURLMock,
    });
    Object.defineProperty(URL, "revokeObjectURL", {
      configurable: true,
      writable: true,
      value: revokeObjectURLMock,
    });

    renderDashboard();
    await setBudget("80");
    await addExpense("Coffee", "4.5");

    await user.click(screen.getByRole("button", { name: "Export CSV" }));
    expect(clickSpy).toHaveBeenCalled();
    expect(createObjectURLMock).toHaveBeenCalledTimes(1);

    const blob = createObjectURLMock.mock.calls[0][0] as Blob;
    const csvText = await readBlobAsText(blob);

    expect(csvText).toContain("date,name,category,amount_usd,note");
    expect(csvText).toContain("Coffee");
  });
});
