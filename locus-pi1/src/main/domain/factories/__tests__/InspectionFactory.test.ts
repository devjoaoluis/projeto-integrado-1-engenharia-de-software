import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { InspectionFactory } from "../InspectionFactory";
import { EntryInspection, ExitInspection, InspectionData } from "../../entities/Inspection";

const inspectionData: InspectionData = {
  id: "inspection-1",
  propertyId: "property-1",
  contractId: "contract-1",
  inspectedAt: 1_700_000_000_000,
  description: "Inspection",
  reportReference: null,
  createdAt: 1_700_000_000_000,
};

describe("InspectionFactory", () => {
  it("creates the concrete entry inspection", () => {
    const inspection = InspectionFactory.create("ENTRY", inspectionData);

    assert.ok(inspection instanceof EntryInspection);
    assert.equal(inspection.type, "ENTRY");
    assert.equal(inspection.contractId, inspectionData.contractId);
  });

  it("creates the concrete exit inspection", () => {
    const inspection = InspectionFactory.create("EXIT", inspectionData);

    assert.ok(inspection instanceof ExitInspection);
    assert.equal(inspection.type, "EXIT");
  });
});
