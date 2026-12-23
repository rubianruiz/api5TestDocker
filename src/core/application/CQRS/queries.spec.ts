import { CqrsModule, QueryBus } from '@nestjs/cqrs';
import { ElasticsearchService } from '@nestjs/elasticsearch';
import { getModelToken } from '@nestjs/sequelize';
import { Test } from '@nestjs/testing';
import { Sequelize } from 'sequelize-typescript';
import { City } from '../../../infrastructure/persistence/api5TestDocker/configuration/City';
import { State } from '../../../infrastructure/persistence/api5TestDocker/configuration/State';
import {
  GetAllPaginatedCityDTO,
  GetByIdCityDTO,
} from '../DTO/queries/CityQueriesDTO';
import {
  GetAllPaginatedStateDTO,
  GetByIdStateDTO,
} from '../DTO/queries/StateQueriesDTO';
import { GetAllQueryCity } from './City/queries/GetAllQueryCity';
import { GetByIdCity } from './City/queries/GetByIdCity';
import { GetAllQueryState } from './State/queries/GetAllQueryState';
import { GetByIdState } from './State/queries/GetByIdState';

describe('City and State queries', () => {
  const documents = {
    city: { Id: 'e587ac72-7622-4f7c-949b-f8eb364fac7e', Name: 'Medellin' },
    state: { Id: '6f0fe710-6097-4129-b20a-78cba8c56f90', Name: 'Antioquia' },
  };
  const search = jest.fn(async ({ index }) => ({
    hits: { hits: [{ _source: documents[index] }] },
  }));
  let queryBus: QueryBus;

  beforeAll(async () => {
    new Sequelize({ dialect: 'mssql', models: [City, State] });
    jest.spyOn(City, 'findByPk').mockResolvedValue('a city' as any);
    jest.spyOn(State, 'findByPk').mockResolvedValue('a state' as any);

    const module = await Test.createTestingModule({
      imports: [CqrsModule],
      providers: [
        GetAllQueryCity,
        GetByIdCity,
        GetAllQueryState,
        GetByIdState,
        { provide: getModelToken(City), useValue: City },
        { provide: getModelToken(State), useValue: State },
        {
          provide: ElasticsearchService,
          useValue: { search },
        },
      ],
    }).compile();
    await module.init();
    queryBus = module.get(QueryBus);
  });

  it('gets each entity by id from its own table', async () => {
    expect(await queryBus.execute(new GetByIdCityDTO())).toBe('a city');
    expect(await queryBus.execute(new GetByIdStateDTO())).toBe('a state');
  });

  it('lists each entity from its own index with its stored id', async () => {
    const [city] = await queryBus.execute<any, City[]>(
      Object.assign(new GetAllPaginatedCityDTO(), { page: 1, limit: 10 }),
    );
    const [state] = await queryBus.execute<any, State[]>(
      Object.assign(new GetAllPaginatedStateDTO(), { page: 1, limit: 10 }),
    );
    expect(city.toJSON()).toMatchObject(documents.city);
    expect(state.toJSON()).toMatchObject(documents.state);
  });

  it.each([GetAllPaginatedCityDTO, GetAllPaginatedStateDTO])(
    'skips whole pages when listing with %p',
    async (Query) => {
      await queryBus.execute(
        Object.assign(new Query(), { page: 3, limit: 10 }),
      );
      expect(search).toHaveBeenLastCalledWith(
        expect.objectContaining({ body: { from: 20, size: 10 } }),
      );
    },
  );
});
