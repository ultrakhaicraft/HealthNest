import { ApiResponseWrapper, PaginatedResponse } from '../../models/ApiClientModel';
import { HealthCheckupEventCreateDTO, HealthCheckupEventDetailDTO, HealthCheckupEventQueryParams, HealthCheckupEventUpdateDTO, ViewHealthCheckupEventDTO } from '../../models/HealthCheckupEventModel';
import apiClient from '../ApiClient';




export const HealthCheckupEventService = {

    //Get health checkups events for dashboard with custom query params
    getTop5HealthCheckupEvents: async (): Promise<ViewHealthCheckupEventDTO[]> => {
        const dashboardQueryParams: HealthCheckupEventQueryParams = {
            pageIndex: 1,
            pageSize: 5,
            sortByLatestDateOccured: true,
            Status: 'Upcoming'
        }
        const response =await apiClient.get<ApiResponseWrapper<PaginatedResponse<ViewHealthCheckupEventDTO>>>('/health-checkup-event',
            { params: dashboardQueryParams }
        );
        return response.data.data.data;
    },

    //Get all health checkup events for dashboard with custom query params
    getAllHealthCheckupEvents: async (dashboardQueryParams: HealthCheckupEventQueryParams): Promise<PaginatedResponse<ViewHealthCheckupEventDTO>> => {
        
        const response =await apiClient.get<ApiResponseWrapper<PaginatedResponse<ViewHealthCheckupEventDTO>>>('/health-checkup-event',
            { params: dashboardQueryParams }
        );
        return response.data.data;
    },

    getById: async (id: string): Promise<HealthCheckupEventDetailDTO> => {
        const response = await apiClient.get<ApiResponseWrapper<HealthCheckupEventDetailDTO>>
            (`/health-checkup-event/${id}`);
        return response.data.data;
    },


    create: async (data: HealthCheckupEventCreateDTO): Promise<String> => {
        const response = await apiClient.post<ApiResponseWrapper<String>>
            ('/health-checkup-event', data);
        return response.data.data;
    },

    delete: async (id: string): Promise<boolean> => {
        const response = await apiClient.delete<ApiResponseWrapper<boolean>>(`/health-checkup-event/${id}`);
        return response.data.data;
    },

    cancel: async (id: string): Promise<boolean> => {
        const response = await apiClient.patch<ApiResponseWrapper<boolean>>(`/health-checkup-event/cancel/${id}`);
        return response.data.data;
    },
    
    update: async (id: string, data: HealthCheckupEventUpdateDTO): Promise<String> => {
        const response = await apiClient.put<ApiResponseWrapper<String>>
            (`/health-checkup-event/${id}`, data);
        return response.data.data;
    }

}