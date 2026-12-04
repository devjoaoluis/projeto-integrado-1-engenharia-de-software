import { ImobiliariaFacade } from "../facades/ImobiliariaFacade";
import { CancelRentalOptions } from "../use-cases/CancelRental";
import { CreateRental, CreateRentalDTO } from "../use-cases/CreateRental";
import { GetRental } from "../use-cases/GetRental";
import { GetRentalTerminationSummary } from "../use-cases/GetRentalTerminationSummary";
import { ListRentals } from "../use-cases/ListRentals";
import { ReleaseRentalKeys } from "../use-cases/ReleaseRentalKeys";
import { TerminateRental, TerminateRentalDTO } from "../use-cases/TerminateRental";
import { UpdateRentalPrerequisites, UpdateRentalPrerequisitesDTO } from "../use-cases/UpdateRentalPrerequisites";

export class RentalController {
  private readonly facade: ImobiliariaFacade;

  constructor(
    private readonly createRental: CreateRental,
    private readonly getRental: GetRental,
    private readonly listRentals: ListRentals,
    private readonly updatePrerequisites: UpdateRentalPrerequisites,
    private readonly releaseKeys: ReleaseRentalKeys,
    private readonly getTerminationSummary: GetRentalTerminationSummary,
    private readonly terminateRental: TerminateRental,
  ) {
    this.facade = new ImobiliariaFacade(getRental, getTerminationSummary);
  }

  create(data: CreateRentalDTO) {
    return this.createRental.execute(data);
  }

  get(id: string) {
    return this.getRental.execute(id);
  }

  list() {
    return this.listRentals.execute();
  }

  updateRentalPrerequisites(data: UpdateRentalPrerequisitesDTO) {
    return this.updatePrerequisites.execute(data);
  }

  releaseRentalKeys(id: string) {
    return this.releaseKeys.execute(id);
  }

  getTerminationSummaryForRental(id: string) {
    return this.getTerminationSummary.execute(id);
  }

  getOverview(id: string) {
    return this.facade.getRentalOverview(id);
  }

  terminate(data: TerminateRentalDTO | string) {
    return this.terminateRental.execute(data);
  }

  async cancel(id: string, options?: CancelRentalOptions) {
    await this.terminateRental.execute({ rentalId: id, ...options });
    return { success: true };
  }
}
