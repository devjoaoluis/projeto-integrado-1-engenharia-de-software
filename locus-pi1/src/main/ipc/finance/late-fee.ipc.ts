import { ipcMain } from "electron";
import { ContractRulesLateFeeStrategy } from "../../application/finance/strategies/ContractRulesLateFeeStrategy";
import { GlobalRulesLateFeeStrategy } from "../../application/finance/strategies/GlobalRulesLateFeeStrategy";
import {
  CalculateDailyLateFee,
  CalculateDailyLateFeeDTO,
} from "../../application/use-cases/CalculateDailyLateFee";
import { DrizzleFinancialRepository } from "../../infrastructure/repositories/DrizzleFinancialRepository";

export function registerLateFeeIpc() {
  const calculateDailyLateFee = new CalculateDailyLateFee();
  const financialRepository = new DrizzleFinancialRepository();

  ipcMain.handle("late-fee:calculate", async (_, data: CalculateDailyLateFeeDTO) => {
    const globalSettings = await financialRepository.getGlobalSettings();

    if (data.contractId) {
      const contractSettings = await financialRepository.getContractSettings(data.contractId);
      const strategy = new ContractRulesLateFeeStrategy(contractSettings, globalSettings);
      return calculateDailyLateFee.execute(data, globalSettings, strategy);
    }

    const strategy = new GlobalRulesLateFeeStrategy();
    return calculateDailyLateFee.execute(data, globalSettings, strategy);
  });
}