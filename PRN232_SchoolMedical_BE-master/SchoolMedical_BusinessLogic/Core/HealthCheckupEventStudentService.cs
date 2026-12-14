using HealthNest_BusinessLogic.Interface;
using HealthNest_BusinessLogic.Utility;
using HealthNest_DAO.DTOModels;
using HealthNest_DAO.Entities;
using HealthNest_DAO.Enums;
using HealthNest_DAO.Interfaces;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;
using Org.BouncyCastle.Asn1.Ocsp;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace HealthNest_BusinessLogic.Core;

public class HealthCheckupEventStudentService : IHealthCheckupEventStudentService
{
	private readonly IUnitOfWork _unitOfWork;
	private readonly IGenericRepository<HealthcheckupeventStudent> _healthCheckupEventStudentRepository;
	private readonly IGenericRepository<Healthcheckupevent> _healthCheckupEventRepository;

	public HealthCheckupEventStudentService(IUnitOfWork unitOfWork, IGenericRepository<HealthcheckupeventStudent> healthCheckupEventStudentRepository, IGenericRepository<Healthcheckupevent> healthCheckupEventRepository)
	{
		_unitOfWork = unitOfWork;
		_healthCheckupEventStudentRepository = healthCheckupEventStudentRepository;
		_healthCheckupEventRepository = healthCheckupEventRepository;
	}


	public async Task<PagingModel<ViewHealthCheckupEventStudentModel>> FindHealthCheckupeEventStudentByParentId(string parentId, HealthCheckupEventStudentQuery request)
	{
		var query = _healthCheckupEventStudentRepository.GetQueryable().Where(x => x.RegisteredByParent == parentId);

		if (!string.IsNullOrEmpty(request.ParticipantStatus))
		{
			query = query.Where(s => s.Status == request.ParticipantStatus);
		}

		query = request.SortByDateSignUp ? query.OrderByDescending(s => s.SignupDate) : query.OrderBy(s => s.SignupDate);

		int totalItems = await query.CountAsync();

		query = query.Skip((request.PageIndex - 1) * request.PageSize)
				.Take(request.PageSize);

		List<ViewHealthCheckupEventStudentModel> viewData = await query.Select(i => new ViewHealthCheckupEventStudentModel
		{
			SignUpId = i.SignUpId,

			HealthCheckupEventId = i.HealthcheckupeventId,
			StudentId = i.StudentId,
			SignupDate = i.SignupDate,
			Status = i.Status

		}).ToListAsync();



		var pagedResult = PagingExtension.ToPagingModel(viewData, totalCount: totalItems, pageIndex: request.PageIndex, request.PageSize);

		return pagedResult;
	}

	public async Task<PagingModel<ViewHealthCheckupEventStudentModel>> FindHealthCheckupEventStudentByEventId(string eventId, HealthCheckupEventStudentQuery request)
	{
		var query = _healthCheckupEventStudentRepository.GetQueryable().Where(x => x.HealthcheckupeventId == eventId);

		if (!string.IsNullOrEmpty(request.ParticipantStatus))
		{
			query = query.Where(s => s.Status == request.ParticipantStatus);
		}

		query = request.SortByDateSignUp ? query.OrderByDescending(s => s.SignupDate) : query.OrderBy(s => s.SignupDate);

		int totalItems = await query.CountAsync();

		query = query.Skip((request.PageIndex - 1) * request.PageSize)
				.Take(request.PageSize);

		List<ViewHealthCheckupEventStudentModel> viewData = await query.Select(i => new ViewHealthCheckupEventStudentModel
		{
			SignUpId = i.SignUpId,
			HealthCheckupEventId = i.HealthcheckupeventId,
			StudentId = i.StudentId,
			SignupDate = i.SignupDate,
			Status = i.Status,

		}).ToListAsync();



		var pagedResult = PagingExtension.ToPagingModel(viewData, totalCount: totalItems, pageIndex: request.PageIndex, request.PageSize);

		return pagedResult;
	}

	public async Task<PagingModel<ViewHealthCheckupEventStudentModel>> FindHealthCheckupEventStudentByStudentId(string studentId, HealthCheckupEventStudentQuery request)
	{
		var query = _healthCheckupEventStudentRepository.GetQueryable().Where(x => x.StudentId == studentId);

		if (!string.IsNullOrEmpty(request.ParticipantStatus))
		{
			query = query.Where(s => s.Status == request.ParticipantStatus);
		}

		query = request.SortByDateSignUp ? query.OrderByDescending(s => s.SignupDate) : query.OrderBy(s => s.SignupDate);

		int totalItems = await query.CountAsync();

		query = query.Skip((request.PageIndex - 1) * request.PageSize)
				.Take(request.PageSize);

		List<ViewHealthCheckupEventStudentModel> viewData = await query.Select(i => new ViewHealthCheckupEventStudentModel
		{
			SignUpId = i.SignUpId,
			HealthCheckupEventId = i.HealthcheckupeventId,
			StudentId = i.StudentId,
			SignupDate = i.SignupDate,
			Status = i.Status,

		}).ToListAsync();



		var pagedResult = PagingExtension.ToPagingModel(viewData, totalCount: totalItems, pageIndex: request.PageIndex, request.PageSize);

		return pagedResult;
	}

	public async Task<ViewHealthCheckupEventStudentDetailModel> ViewHealthCheckupEventStudentDetail(string studentId, string eventId)
	{
		var detail = await _healthCheckupEventStudentRepository.GetQueryable()
			   .Where(x => x.HealthcheckupeventId == eventId && x.StudentId == studentId)
			   .Select(x => new ViewHealthCheckupEventStudentDetailModel
			   {
				   SignUpId = x.SignUpId,
				   HealthCheckupEventId = x.HealthcheckupeventId,
				   StudentId = x.StudentId,
				   StudentName = x.Student.Account.FullName,
				   CheckedBy = x.CheckedBy,
				   CheckedByName = x.Nurse.Account.FullName ?? "N/A",
				   RegisteredByParent = x.RegisteredByParent,
				   Note = x.Note,
				   Status = x.Status,
				   ResultSummary = x.ResultSummary,
				   SignupDate = x.SignupDate,
				   UpdatedAt = x.UpdatedAt
			   })
			   .FirstOrDefaultAsync();

		if (detail == null)
			throw new NotFoundException(
				$"Can't find health checkup participant data with student Id: {studentId} and health checkup event id: {eventId}");

		return detail;
	}


	public async Task ApproveStudentToEventAsync(string eventId, string studentId, string checkedById)
	{
		var eventParticipant = await _healthCheckupEventStudentRepository.GetQueryable()
									.Where(s => s.HealthcheckupeventId == eventId && s.StudentId == studentId)
									.FirstOrDefaultAsync();

		if (eventParticipant == null)
		{
			throw new NotFoundException($"Can't found this health check up participant data with student Id: {studentId} and health checkup event id: {eventId}");
		}

		// Validate if the status value is suitable for update
		var newStatus = ValidateAttendantStatus.ParseStatus(AttentdanceStatus.Approved.ToString());
		ValidateAttendantStatus.ValidateEventStatusTransition(eventParticipant.Status, eventParticipant.StudentId, eventParticipant.HealthcheckupeventId, newStatus, false);

		//Note: Vaccine Event and Student Id are excluded from update
		eventParticipant.Status = AttentdanceStatus.Approved.ToString();
		eventParticipant.CheckedBy = checkedById;
		eventParticipant.UpdatedAt = DateTime.Now;


		await _healthCheckupEventStudentRepository.UpdateAsync(eventParticipant);
		await _unitOfWork.SaveAsync();
	}

	public async Task CancelSignUp(string eventId, string studentId)
	{
		//Check for event
		Healthcheckupevent ev = _healthCheckupEventRepository.GetById(eventId)
		?? throw new NotFoundException("Vaccine Event", eventId);


		var eventParticipant = await _healthCheckupEventStudentRepository.GetQueryable()
									.Where(s => s.HealthcheckupeventId == eventId && s.StudentId == studentId)
									.FirstOrDefaultAsync();

		if (eventParticipant == null)
		{
			throw new NotFoundException($"Can't found this health check up participant data with student Id: {studentId} and health checkup event id: {eventId}");
		}

		//Check for Signup Period
		if (!Enum.TryParse<EventStatus>(ev.Status, true, out var evStatus) || evStatus != EventStatus.Signup
	   || ev.DateSignupEnd is not { } end || DateTime.Now > end)
			throw new BadRequestException("Sign-up has closed. Please contact the school nurse to cancel.");

		// Validate if the status value is suitable for update
		var newStatus = ValidateAttendantStatus.ParseStatus(AttentdanceStatus.Cancelled.ToString());
		ValidateAttendantStatus.ValidateEventStatusTransition(eventParticipant.Status, eventParticipant.StudentId, eventParticipant.HealthcheckupeventId, newStatus, false);

		//Note: Vaccine Event and Student Id are excluded from update
		eventParticipant.Status = AttentdanceStatus.Cancelled.ToString();
		eventParticipant.UpdatedAt = DateTime.Now;


		await _healthCheckupEventStudentRepository.UpdateAsync(eventParticipant);
		await _unitOfWork.SaveAsync();
	}

	public  async Task CompleteStudentEventAsync(string eventId, string studentId, string checkedById, string ResultSummary)
	{
		var eventParticipant = await _healthCheckupEventStudentRepository.GetQueryable()
							.Where(s => s.HealthcheckupeventId == eventId && s.StudentId == studentId)
							.Include(s => s.Healthcheckupevent)
							.FirstOrDefaultAsync();

		if (eventParticipant == null)
		{
			throw new NotFoundException($"Can't found this health check up participant data with student Id: {studentId} and health checkup event id: {eventId}");
		}

		//On update on the date of event and later on
		var eventDate = eventParticipant.Healthcheckupevent.DateOccurred.Date;

		if (DateTime.Today < eventDate)
		{
			throw new BadRequestException("Cannot change the participant status to complete if the vaccine event day hasn't occurred yet.");
		}

		// Validate if the status value is suitable for update
		var newStatus = ValidateAttendantStatus.ParseStatus(AttentdanceStatus.Rejected.ToString());
		ValidateAttendantStatus.ValidateEventStatusTransition(eventParticipant.Status, eventParticipant.StudentId, eventParticipant.HealthcheckupeventId, newStatus, true);


		eventParticipant.Status = AttentdanceStatus.Completed.ToString();
		eventParticipant.CheckedBy = checkedById;
		eventParticipant.UpdatedAt = DateTime.Now;
		eventParticipant.ResultSummary = ResultSummary;



		await _healthCheckupEventStudentRepository.UpdateAsync(eventParticipant);
		await _unitOfWork.SaveAsync();
	}

	public async Task RejectStudentFromEventAsync(string eventId, string studentId, string checkedById)
	{
		var eventParticipant = await _healthCheckupEventStudentRepository.GetQueryable()
					.Where(s => s.HealthcheckupeventId == eventId && s.StudentId == studentId)
					.FirstOrDefaultAsync();

		if (eventParticipant == null)
		{
			throw new NotFoundException($"Can't found this health check up participant data with student Id: {studentId} and health checkup event id: {eventId}");
		}

		// Validate if the status value is suitable for update
		var newStatus = ValidateAttendantStatus.ParseStatus(AttentdanceStatus.Rejected.ToString());
		ValidateAttendantStatus.ValidateEventStatusTransition(eventParticipant.Status, eventParticipant.StudentId, eventParticipant.HealthcheckupeventId, newStatus, true);


		eventParticipant.Status = AttentdanceStatus.Rejected.ToString();
		eventParticipant.CheckedBy = checkedById;
		eventParticipant.UpdatedAt = DateTime.Now;


		await _healthCheckupEventStudentRepository.UpdateAsync(eventParticipant);
		await _unitOfWork.SaveAsync();
	}

	public Task SignUpStudentAsync(CreateHealthCheckupEventStudentModel request, string parentId, bool IsSignUpAgain)
	{
		throw new NotImplementedException();
	}

	public async Task UpdateNote(string eventId, string studentId, string note)
	{
		var eventParticipant = await _healthCheckupEventStudentRepository.GetQueryable()
													.Where(s => s.HealthcheckupeventId == eventId && s.StudentId == studentId)
													.FirstOrDefaultAsync();

		if (eventParticipant == null)
		{
			throw new NotFoundException($"Can't found this health checkup participant data with student Id: {studentId} and health checkup event id: {eventId}");
		}

		// Validate if the status value is suitable for update
		var newStatus = ValidateAttendantStatus.ParseStatus(AttentdanceStatus.Approved.ToString());
		ValidateAttendantStatus.ValidateEventStatusTransition(eventParticipant.Status, eventParticipant.StudentId, eventParticipant.HealthcheckupeventId, newStatus, false);

		//Note: Vaccine Event and Student Id are excluded from update
		eventParticipant.UpdatedAt = DateTime.Now;
		eventParticipant.Note = note;


		await _healthCheckupEventStudentRepository.UpdateAsync(eventParticipant);
		await _unitOfWork.SaveAsync();
	}

}
