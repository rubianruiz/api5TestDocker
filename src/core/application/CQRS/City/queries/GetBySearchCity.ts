import { ConfigService } from "@nestjs/config";
import { QueryHandler, IQueryHandler } from "@nestjs/cqrs";
import { InjectModel } from "@nestjs/sequelize";
import { Op } from "sequelize";
import { City } from "../../../../../infrastructure/persistence/api5TestDocker/configuration/City";
import { GetBySearchCityDTO } from "../../../DTO/queries/CityQueriesDTO";

@QueryHandler(GetBySearchCityDTO)
export class GetBySearchCity implements IQueryHandler<GetBySearchCityDTO> {
    constructor(@InjectModel(City, new ConfigService().get<string>('database_database_name')) private readonly city: typeof City) {
    }

    public async execute(query: GetBySearchCityDTO): Promise<City[]> {

        const { propertyName, searchExpression } = query;
        return await this.city.findAll({
            where: {
                [propertyName]: {
                    [Op.like]: searchExpression
                }
            }
        });

    }
}
