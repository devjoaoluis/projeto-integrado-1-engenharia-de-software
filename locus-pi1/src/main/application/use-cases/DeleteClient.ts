import { IClientRepository } from "../../domain/repositories/IClientRepository";
import { IRentalRepository } from "../../domain/repositories/IRentalRepository";
import { IPropertyHistoryRepository } from "../../domain/repositories/IPropertyHistoryRepository";

export class DeleteClient {
  constructor(
    private clientRepository: IClientRepository,
    private rentalRepository?: IRentalRepository,
    private historyRepository?: IPropertyHistoryRepository,
  ) {}

  async execute(id: string): Promise<void> {
    const client = await this.clientRepository.findById(id);
    if (!client) {
      throw new Error(`Client with id ${id} not found`);
    }

    if (this.rentalRepository) {
      const rentals = await this.rentalRepository.findAll();
      if (rentals.some((rental) => rental.tenantId === id)) {
        throw new Error("Não é possível excluir cliente com locação ativa ou vinculada.");
      }
    }

    if (this.historyRepository) {
      const contracts = await this.historyRepository.findAllContracts();
      if (contracts.some((contract) => contract.tenantId === id)) {
        throw new Error("Não é possível excluir cliente com histórico de contrato vinculado.");
      }
    }

    await this.clientRepository.delete(id);
  }
}
