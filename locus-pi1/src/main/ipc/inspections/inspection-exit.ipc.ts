import { ipcMain } from "electron";
import { RecordExitInspection, RecordExitInspectionDTO } from "../../application/use-cases/RecordExitInspection";
import { DrizzleInspectionRepository } from "../../infrastructure/repositories/DrizzleInspectionRepository";
import { DrizzlePropertyRepository } from "../../infrastructure/repositories/DrizzlePropertyRepository";
import { DrizzlePropertyHistoryRepository } from "../../infrastructure/repositories/DrizzlePropertyHistoryRepository";
import { LocalFileStorage } from "../../infrastructure/filesystem/LocalFileStorage";
import { InspectionController } from "../../application/controllers/InspectionController";
import { GetInspection } from "../../application/use-cases/GetInspection";
import { ListInspections } from "../../application/use-cases/ListInspections";
import { RecordEntryInspection } from "../../application/use-cases/RecordEntryInspection";

export function registerInspectionExitIpc() {
  const inspections = new DrizzleInspectionRepository();
  const properties = new DrizzlePropertyRepository();
  const history = new DrizzlePropertyHistoryRepository();
  const controller = new InspectionController(
    new GetInspection(inspections),
    new ListInspections(inspections, properties, history),
    new RecordEntryInspection(inspections, properties, history, new LocalFileStorage()),
    new RecordExitInspection(inspections, properties, history, new LocalFileStorage()),
  );
  ipcMain.handle("inspections:record-exit", (_, data: RecordExitInspectionDTO) => controller.recordExit(data));
}
