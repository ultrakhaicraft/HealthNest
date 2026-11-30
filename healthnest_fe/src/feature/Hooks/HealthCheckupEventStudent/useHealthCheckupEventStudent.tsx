import { useState, useCallback, useEffect } from "react";
import { CompleteHealthcheckupRequest, CreateHealthCheckupEventStudentModel, HealthCheckupEventStudentQuery, ViewHealthCheckupEventStudentDetailModel, ViewHealthCheckupEventStudentModel } from "../../../models/HealthCheckupEventStudentModel";
import { UpdateNoteRequest } from "../../../models/VaccineEventStudentModel";
import { HealthCheckupEventStudentService } from "../../API/HealthCheckupEventStudentService";

export function useHealthCheckupEventStudent(
    filters: HealthCheckupEventStudentQuery, mode: 'parent' | 'student' | 'event', studentId?: string, eventId?: string) {
    const [data, setData] = useState<ViewHealthCheckupEventStudentModel[]>([]);
    const [loading, setLoading] = useState(false);
    const [totalPages, setTotalPages] = useState(0);
    const [totalItems, setTotalItems] = useState(0);
    const [error, setError] = useState<string | null>(null);

    const refetch = useCallback(() => {
        setLoading(true);
        setError(null);
        switch (mode) {
            case 'parent':
                return HealthCheckupEventStudentService.GetSignUpsByParent(filters) //Backend will get the parentId from the token, so no need to pass it here
                    .then((res) => {
                        setData(res.data);
                        setTotalPages(res.totalPages);
                        setTotalItems(res.totalCount);
                    })
                    .catch(() => setError('Failed to load health checkup events signup.'))
                    .finally(() => setLoading(false));
            case 'student':
                return HealthCheckupEventStudentService.GetSignUpsByStudentId(studentId ?? "", filters)
                    .then((res) => {
                        setData(res.data);
                        setTotalPages(res.totalPages);
                        setTotalItems(res.totalCount);
                    })
                    .catch(() => setError('Failed to load health checkup events signup.'))
                    .finally(() => setLoading(false));
            case 'event':
                return HealthCheckupEventStudentService.GetStudentsByEventId(eventId ?? "", filters)
                    .then((res) => {
                        setData(res.data);
                        setTotalPages(res.totalPages);
                        setTotalItems(res.totalCount);
                    })
                    .catch(() => setError('Failed to load health checkup events signup.'))
                    .finally(() => setLoading(false));
        }
    }, [filters, mode, studentId, eventId]);

    useEffect(() => {
        refetch();
    }, [refetch]);

    const getById = useCallback((eventId: string, studentId: string): Promise<ViewHealthCheckupEventStudentDetailModel> => {
        const vaccineEvent = HealthCheckupEventStudentService.getHealthCheckupEventStudentDetailById(eventId, studentId);
        console.log('Fetched health check event signup details:', vaccineEvent);
        return vaccineEvent;
    }, []);

    const signUpStudentToEvent = useCallback(
        async (payload: CreateHealthCheckupEventStudentModel, IsSignUpAgain: boolean) => {
            await HealthCheckupEventStudentService.SignUpStudent(payload,IsSignUpAgain);
            await refetch();
        },
        [refetch]
    );

    const rejectStudentFromEvent = useCallback(
        async (eventId: string, studentId: string) => {
            await HealthCheckupEventStudentService.RejectStudent(eventId, studentId);
            await refetch();
        },
        [refetch]
    );

    const approveStudentForEvent = useCallback(
        async (eventId: string, studentId: string) => {
            await HealthCheckupEventStudentService.ApproveStudent(eventId, studentId);
            await refetch();
        },
        [refetch]
    );

    const cancelSignup = useCallback(
        async (eventId: string, studentId: string) => {
            await HealthCheckupEventStudentService.CancelSignUp(eventId, studentId);
            await refetch();
        },
        [refetch]
    );

    const CompleteStudentVaccineEvent = useCallback(
        async (eventId: string, studentId: string, payload: CompleteHealthcheckupRequest) => {
            await HealthCheckupEventStudentService.CompleteStudentHealthCheckup(eventId, studentId, payload);
            await refetch();
        },
        [refetch]
    );

    const UpdateNote = useCallback(
        async (eventId: string, studentId: string, payload: UpdateNoteRequest) => {
            await HealthCheckupEventStudentService.UpdateNote(eventId, studentId, payload);
            await refetch();
        },
        [refetch]
    );



    return { data, loading, error, totalPages, totalItems, refetch, getById, signUpStudentToEvent, rejectStudentFromEvent, approveStudentForEvent, cancelSignup, CompleteStudentVaccineEvent, UpdateNote };
}