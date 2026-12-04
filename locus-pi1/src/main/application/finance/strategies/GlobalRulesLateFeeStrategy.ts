import {
  FinancialCharges,
  FinancialInstallment,
  calcularEncargos,
} from "../../../domain/entities/FinancialCharges";
import { ILateFeeStrategy, LateFeeStrategyContext } from "../../../domain/entities/ILateFeeStrategy";

export class GlobalRulesLateFeeStrategy implements ILateFeeStrategy {
  readonly name = "global-rules";

  calculate(installment: FinancialInstallment, context: LateFeeStrategyContext): FinancialCharges {
    return calcularEncargos(installment, context.rules, context.calculationDate);
  }
}