import { CalculateDailyLateFee, CalculateDailyLateFeeDTO } from "../use-cases/CalculateDailyLateFee";
import { DrizzleFinancialRepository } from "../../infrastructure/repositories/DrizzleFinancialRepository";

export class LateFeeController {
  constructor(
    private readonly calculateDailyLateFee: CalculateDailyLateFee,
    private readonly financialRepository: DrizzleFinancialRepository,
  ) {}

  async calculate(data: CalculateDailyLateFeeDTO) {
    const settings = await this.financialRepository.getGlobalSettings();
    return this.calculateDailyLateFee.execute(data, settings);
  }
}
