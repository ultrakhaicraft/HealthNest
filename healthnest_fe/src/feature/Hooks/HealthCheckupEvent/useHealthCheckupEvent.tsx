import { useState, useCallback, useEffect } from "react";
import { VaccineEventCreateDTO, VaccineEventDetailDTO, VaccineEventUpdateDTO } from "../../../models/VaccineEventModel";
import { VaccineCheckupEventService } from "../../API/VaccineCheckupEventService";
import { HealthCheckupEventDetailDTO, HealthCheckupEventQueryParams, ViewHealthCheckupEventDTO } from "../../../models/HealthCheckupEventModel";
import { HealthCheckupEventService } from "../../API/HealthCheckupEventService";

export function useHealthCheckupEvent(filters: HealthCheckupEventQueryParams) {
  const [data, setData] = useState<ViewHealthCheckupEventDTO[]>([]);
  const [loading, setLoading] = useState(false);
  const [totalPages, setTotalPages] = useState(0);
  const [totalItems, setTotalItems] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const refetch = useCallback(() => {
    setLoading(true);
    setError(null);
    return HealthCheckupEventService.getAllHealthCheckupEvents(filters)
      .then((res) => {
        setData(res.data);
        setTotalPages(res.totalPages);
        setTotalItems(res.totalCount);
      })
      .catch(() => setError('Failed to load health checkup events.'))
      .finally(() => setLoading(false));
  }, [filters]);

  useEffect(() => {
    refetch();
  }, [refetch]);

  const getById = useCallback((id: string): Promise<HealthCheckupEventDetailDTO> => {
    const healthCheckupEvent = HealthCheckupEventService.getById(id);
    console.log('Fetched health checkup event details:', healthCheckupEvent);
    return healthCheckupEvent;
  }, []);

  const create = useCallback(
    async (payload: VaccineEventCreateDTO) => {
      await VaccineCheckupEventService.create(payload);
      await refetch();
    },
    [refetch]
  );

  const update = useCallback(
    async (id: string, payload: VaccineEventUpdateDTO) => {
      await HealthCheckupEventService.update(id, payload);
      await refetch();
    },
    [refetch]
  );

  const remove = useCallback(
    async (id: string) => {
      await HealthCheckupEventService.delete(id);
      await refetch();
    },
    [refetch]
  );

   const cancelEvent = useCallback(
    async (id: string) => {
      await HealthCheckupEventService.cancel(id);
      await refetch();
    },
    [refetch]
  );

  return { data, loading, error, totalPages, totalItems, refetch, getById, create, update, remove,cancelEvent };
}