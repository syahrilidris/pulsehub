import { getQuickAddData } from "@/lib/data";
import { QuickAdd } from "./quick-add";

export async function QuickAddLoader() {
  const data = await getQuickAddData();
  return <QuickAdd data={data} />;
}
