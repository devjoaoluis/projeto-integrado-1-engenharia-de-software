import { ipcMain } from "electron";
import { CalculateDailyLateFee, CalculateDailyLateFeeDTO } from "../../application/use-cases/CalculateDailyLateFee";
import { DrizzleFinancialRepository } from "../../infrastructure/repositories/DrizzleFinancialRepository";
import { LateFeeController } from "../../application/controllers/LateFeeController";

export function registerLateFeeIpc() {
  const controller = new LateFeeController(
    new CalculateDailyLateFee(),
    new DrizzleFinancialRepository(),
  );

  ipcMain.handle("late-fee:calculate", (_, data: CalculateDailyLateFeeDTO) => controller.calculate(data));
}
