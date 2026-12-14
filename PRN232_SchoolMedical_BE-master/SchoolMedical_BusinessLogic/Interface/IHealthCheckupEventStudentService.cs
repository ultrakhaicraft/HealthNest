using HealthNest_DAO.DTOModels;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace HealthNest_BusinessLogic.Interface;

public interface IHealthCheckupEventStudentService
{
	public Task SignUpStudentAsync(CreateHealthCheckupEventStudentModel request, string parentId, bool IsSignUpAgain);
	public Task CompleteStudentEventAsync(string eventId, string studentId, string checkedById, string ResultSummary);
	public Task ApproveStudentToEventAsync(string eventId, string studentId, string checkedById);
	public Task RejectStudentFromEventAsync(string eventId, string studentId, string checkedById);
	public Task CancelSignUp(string eventId, string studentId);
	public Task UpdateNote(string eventId, string studentId, string note);



	public Task<ViewHealthCheckupEventStudentDetailModel> ViewHealthCheckupEventStudentDetail(string studentId, string eventId);
	public Task<PagingModel<ViewHealthCheckupEventStudentModel>> FindHealthCheckupEventStudentByEventId(string eventId, HealthCheckupEventStudentQuery query);
	public Task<PagingModel<ViewHealthCheckupEventStudentModel>> FindHealthCheckupeEventStudentByParentId(string parentId, HealthCheckupEventStudentQuery query);
	public Task<PagingModel<ViewHealthCheckupEventStudentModel>> FindHealthCheckupEventStudentByStudentId(string studentId, HealthCheckupEventStudentQuery request);
}
