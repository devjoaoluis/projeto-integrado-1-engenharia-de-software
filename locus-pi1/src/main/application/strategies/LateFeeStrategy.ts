import {
  calcularEncargos,
  FinancialCharges,
  FinancialInstallment,
  FinancialLateRules,
} from "../../domain/entities/FinancialCharges";

export interface LateFeeStrategy {
  calculate(
    installment: FinancialInstallment,
    rules: FinancialLateRules,
    calculationDate: string,
  ): { charges: FinancialCharges; monthlyInterestBasisPoints: number };
}

export class ConfiguredLateFeeStrategy implements LateFeeStrategy {
  calculate(
    installment: FinancialInstallment,
    rules: FinancialLateRules,
    calculationDate: string,
  ) {
    return {
      charges: calcularEncargos(installment, rules, calculationDate),
      monthlyInterestBasisPoints: rules.monthlyInterestBasisPoints,
    };
  }
}

export class NoInterestLateFeeStrategy implements LateFeeStrategy {
  calculate(
    installment: FinancialInstallment,
    rules: FinancialLateRules,
    calculationDate: string,
  ) {
    return {
      charges: calcularEncargos(installment, { ...rules, monthlyInterestBasisPoints: 0 }, calculationDate),
      monthlyInterestBasisPoints: 0,
    };
  }
}
