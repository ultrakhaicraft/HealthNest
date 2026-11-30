import { ApiResponseWrapper, PaginatedResponse } from "../../models/ApiClientModel";
import { CompleteHealthcheckupRequest, CreateHealthCheckupEventStudentModel, HealthCheckupEventStudentQuery, ViewHealthCheckupEventStudentDetailModel, ViewHealthCheckupEventStudentModel } from "../../models/HealthCheckupEventStudentModel";
import { UpdateNoteRequest } from "../../models/VaccineEventStudentModel";
import apiClient from "../ApiClient";

const baseUrl = '/healthcheckup-event-participant';

export const HealthCheckupEventStudentService = {


    SignUpStudent: async (request: CreateHealthCheckupEventStudentModel, IsSignUpAgain: boolean): Promise<String> => {

        const response = await apiClient.post<ApiResponseWrapper<String>>(`${baseUrl}/signups`, request, {
            params: { IsSignUpAgain },
        });
        return response.data.data;
    },

    CancelSignUp: async (eventId: string, studentId: string): Promise<String> => {
        const response = await apiClient.patch<ApiResponseWrapper<String>>
            (`${baseUrl}/${eventId}/signups/${studentId}/cancel`);
        return response.data.data;
    },


    GetSignUpsByParent: async (query: HealthCheckupEventStudentQuery): Promise<PaginatedResponse<ViewHealthCheckupEventStudentModel>> => {
        const response = await apiClient.get<ApiResponseWrapper<PaginatedResponse<ViewHealthCheckupEventStudentModel>>>
            (`${baseUrl}/parents/me/signups`, {
                params: query
            });
        return response.data.data;
    },



    GetStudentsByEventId: async (eventId: string, query: HealthCheckupEventStudentQuery): Promise<PaginatedResponse<ViewHealthCheckupEventStudentModel>> => {
        const response = await apiClient.get<ApiResponseWrapper<PaginatedResponse<ViewHealthCheckupEventStudentModel>>>(`${baseUrl}/${eventId}/students`, {
            params: query
        });
        return response.data.data;
    },

    GetSignUpsByStudentId: async (studentId: string, query: HealthCheckupEventStudentQuery): Promise<PaginatedResponse<ViewHealthCheckupEventStudentModel>> => {
        const response = await apiClient.get<ApiResponseWrapper<PaginatedResponse<ViewHealthCheckupEventStudentModel>>>(`${baseUrl}/students/${studentId}/signups`, {
            params: query
        });
        return response.data.data;
    },

    ApproveStudent: async (eventId: string, studentId: string): Promise<String> => {
        const response = await apiClient.patch<ApiResponseWrapper<String>>(`${baseUrl}/${eventId}/students/${studentId}/approve`);
        return response.data.data;
    },

    RejectStudent: async (eventId: string, studentId: string): Promise<String> => {
        const response = await apiClient.patch<ApiResponseWrapper<String>>(`${baseUrl}/${eventId}/students/${studentId}/reject`);
        return response.data.data;
    },

    CompleteStudentHealthCheckup: async (eventId: string, studentId: string, data: CompleteHealthcheckupRequest): Promise<String> => {
        const response = await apiClient.patch<ApiResponseWrapper<String>>
            (`${baseUrl}/${eventId}/students/${studentId}/complete`, data);
        return response.data.data;
    },

    UpdateNote: async (eventId: string, studentId: string, data: UpdateNoteRequest): Promise<String> => {
        const response = await apiClient.patch<ApiResponseWrapper<String>>
            (`${baseUrl}/${eventId}/students/${studentId}/note`, data);
        return response.data.data;
    },

     getHealthCheckupEventStudentDetailById: async (eventId: string, studentId: string): Promise<ViewHealthCheckupEventStudentDetailModel> => {
        const response = await apiClient.get<ApiResponseWrapper<ViewHealthCheckupEventStudentDetailModel>>
            (`${baseUrl}/${eventId}/students/${studentId}`);
        return response.data.data;
    }
}