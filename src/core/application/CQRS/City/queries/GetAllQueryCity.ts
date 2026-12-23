import { ConfigService } from "@nestjs/config";
import { QueryHandler, IQueryHandler } from "@nestjs/cqrs";
import { ElasticsearchService } from "@nestjs/elasticsearch";
import { InjectModel } from "@nestjs/sequelize";
import { City } from "../../../../../infrastructure/persistence/api5TestDocker/configuration/City";
import { GetAllPaginatedCityDTO } from "../../../DTO/queries/CityQueriesDTO";

@QueryHandler(GetAllPaginatedCityDTO)
export class GetAllQueryCity implements IQueryHandler<GetAllPaginatedCityDTO> {
    constructor(@InjectModel(City, new ConfigService().get<string>('database_database_name')) private readonly city: typeof City, private readonly elasticsearchService: ElasticsearchService) {
    }

    public async execute(command: GetAllPaginatedCityDTO): Promise<City[]> {

        const body = await this.elasticsearchService.search({
            index: 'city',
            body: {
                from: (command.page - 1) * command.limit,
                size: command.limit,
            },
        });
        return body.hits.hits.map((data) =>
            this.city.build(data._source as any, { isNewRecord: false }),
        );

    }
}
