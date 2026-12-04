import { CalculateDailyLateFee, CalculateDailyLateFeeDTO } from "../use-cases/CalculateDailyLateFee";
import { IFinancialRepository } from "../../domain/repositories/IFinancialRepository";

export class LateFeeController {
  constructor(
    private readonly calculateDailyLateFee: CalculateDailyLateFee,
    private readonly financialRepository: IFinancialRepository,
  ) {}

  async calculate(data: CalculateDailyLateFeeDTO) {
    const settings = await this.financialRepository.getGlobalSettings();
    return this.calculateDailyLateFee.execute(data, settings);
  }
}
