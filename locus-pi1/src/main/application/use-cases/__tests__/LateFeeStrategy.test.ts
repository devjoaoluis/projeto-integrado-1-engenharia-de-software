import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  DEFAULT_FINANCIAL_LATE_RULES,
  FinancialInstallment,
  FinancialLateRules,
  calcularEncargos,
} from "../../../domain/entities/FinancialCharges";
import { ContractFinancialSettings } from "../../../domain/entities/FinancialSettings";
import { GlobalRulesLateFeeStrategy } from "../../finance/strategies/GlobalRulesLateFeeStrategy";
import { ContractRulesLateFeeStrategy } from "../../finance/strategies/ContractRulesLateFeeStrategy";
import {
  CalculateDailyLateFee,
  CalculateDailyLateFeeDTO,
} from "../CalculateDailyLateFee";

const sampleInstallment: FinancialInstallment = {
  amountCents: 100_000,
  dueDate: "2026-11-01",
};

const sampleDto: CalculateDailyLateFeeDTO = {
  originalAmount: 1000,
  dueDate: "2026-11-01",
  calculationDate: "2026-11-16",
  contractId: "contract-1",
};

const globalRules: FinancialLateRules = {
  graceDays: 5,
  fineRateBasisPoints: 200, // 2%
  monthlyInterestBasisPoints: 100, // 1% a.m.
};

const contractOwnRules: ContractFinancialSettings = {
  useOwnRules: true,
  graceDays: 2,
  fineRateBasisPoints: 500, // 5%
  monthlyInterestBasisPoints: 200, // 2% a.m.
  updatedAt: 1730000000000,
  updatedBy: null,
};

const calculationDate = "2026-11-16";

describe("Late fee Strategy pattern", () => {
  it("calculates charges with GlobalRulesLateFeeStrategy matching calcularEncargos", () => {
    const strategy = new GlobalRulesLateFeeStrategy();
    const result = strategy.calculate(sampleInstallment, {
      rules: globalRules,
      calculationDate,
    });

    const expected = calcularEncargos(sampleInstallment, globalRules, calculationDate);
    assert.deepEqual(result, expected);
  });

  it("uses contract rules when useOwnRules is true", () => {
    const strategy = new ContractRulesLateFeeStrategy(contractOwnRules, DEFAULT_FINANCIAL_LATE_RULES);
    const result = strategy.calculate(sampleInstallment, {
      rules: globalRules,
      calculationDate,
    });

    const expected = calcularEncargos(
      sampleInstallment,
      {
        graceDays: contractOwnRules.graceDays,
        fineRateBasisPoints: contractOwnRules.fineRateBasisPoints,
        monthlyInterestBasisPoints: contractOwnRules.monthlyInterestBasisPoints,
      },
      calculationDate,
    );
    assert.deepEqual(result, expected);
  });

  it("falls back to context rules when contract settings are null or useOwnRules is false", () => {
    const nullStrategy = new ContractRulesLateFeeStrategy(null, DEFAULT_FINANCIAL_LATE_RULES);
    const disabledStrategy = new ContractRulesLateFeeStrategy(
      { ...contractOwnRules, useOwnRules: false },
      DEFAULT_FINANCIAL_LATE_RULES,
    );

    const expected = calcularEncargos(sampleInstallment, globalRules, calculationDate);

    assert.deepEqual(
      nullStrategy.calculate(sampleInstallment, { rules: globalRules, calculationDate }),
      expected,
    );
    assert.deepEqual(
      disabledStrategy.calculate(sampleInstallment, { rules: globalRules, calculationDate }),
      expected,
    );
  });

  it("delegates calculation in CalculateDailyLateFee according to injected or updated strategy", () => {
    const useCase = new CalculateDailyLateFee(new GlobalRulesLateFeeStrategy());
    const globalResult = useCase.execute(sampleDto, globalRules);

    useCase.setStrategy(
      new ContractRulesLateFeeStrategy(contractOwnRules, DEFAULT_FINANCIAL_LATE_RULES),
    );
    const contractResult = useCase.execute(sampleDto, globalRules);

    assert.notDeepEqual(contractResult, globalResult);
  });
});