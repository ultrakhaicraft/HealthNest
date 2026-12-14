using HealthNest_API.Helpers;
using HealthNest_BusinessLogic.Core;
using HealthNest_BusinessLogic.Interface;
using HealthNest_DAO.DTOModels;
using HealthNest_DAO.Enums;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace HealthNest_API.Controllers;
[ApiController]
[Route("api/healthcheckup-event-participant")]
public class HealthCheckupEventStudentController : Controller
{
	private readonly IHealthCheckupEventStudentService _healthCheckupEventStudentService;

	public HealthCheckupEventStudentController(IHealthCheckupEventStudentService healthCheckupEventStudentService)
	{
		this._healthCheckupEventStudentService = healthCheckupEventStudentService;
	}



	// ---------- Parent ----------

	[HttpPost("signups")]
	[Authorize(Roles = nameof(AccountRole.Parent))]
	public async Task<IActionResult> SignUpStudent([FromBody] CreateHealthCheckupEventStudentModel request, [FromQuery] bool IsSignUpAgain)
	{
		if (!ModelState.IsValid)
			return ValidationErrorResponse();

		string parentId = User.Claims.GetUserIdFromJwtToken();

		await _healthCheckupEventStudentService.SignUpStudentAsync(request, parentId, IsSignUpAgain);

		ApiResponseWrapper<string> response = ApiResponseWrapper<string>
			.Created(string.Empty, "Student with id: " + request.StudentId + " signed up successfully for health checkup event with id: " + request.HealthCheckupEventId);

		return StatusCode(201, response);
	}

	[HttpPatch("{eventId}/signups/{studentId}/cancel")]
	[Authorize(Roles = nameof(AccountRole.Parent))]
	public async Task<IActionResult> CancelSignUp(string eventId, string studentId)
	{

		await _healthCheckupEventStudentService.CancelSignUp(eventId, studentId);

		ApiResponseWrapper<string> response = ApiResponseWrapper<string>
			.Success(string.Empty, "Sign-up cancelled successfully for  health checkup event with id: " + eventId + " for Student with id: " + studentId);

		return Ok(response);
	}

	[HttpGet("parents/me/signups")]
	[Authorize(Roles = nameof(AccountRole.Parent))]
	public async Task<IActionResult> GetSignUpsByParent([FromQuery] HealthCheckupEventStudentQuery request)
	{
		string parentId = User.Claims.GetUserIdFromJwtToken();

		var result = await _healthCheckupEventStudentService.FindHealthCheckupeEventStudentByParentId(parentId, request);

		ApiResponseWrapper<PagingModel<ViewHealthCheckupEventStudentModel>> response =
			ApiResponseWrapper<PagingModel<ViewHealthCheckupEventStudentModel>>
				.Success(result, "Get children's  health checkup event sign-ups successfully");

		return Ok(response);
	}

	// ---------- Nurse ----------

	[HttpGet("{eventId}/students")]
	[Authorize(Roles = nameof(AccountRole.SchoolNurse))]
	public async Task<IActionResult> GetStudentsByEventId(string eventId, [FromQuery] HealthCheckupEventStudentQuery request)
	{
		var result = await _healthCheckupEventStudentService.FindHealthCheckupEventStudentByEventId(eventId, request);

		ApiResponseWrapper<PagingModel<ViewHealthCheckupEventStudentModel>> response =
			ApiResponseWrapper<PagingModel<ViewHealthCheckupEventStudentModel>>
				.Success(result, "Get students of health checkup event successfully with id: " + eventId);

		return Ok(response);
	}

	[HttpGet("students/{studentId}/signups")]
	[Authorize(Roles = nameof(AccountRole.SchoolNurse))]
	public async Task<IActionResult> GetSignUpsByStudentId(string studentId, [FromQuery] HealthCheckupEventStudentQuery request)
	{
		var result = await _healthCheckupEventStudentService.FindHealthCheckupEventStudentByStudentId(studentId, request);

		ApiResponseWrapper<PagingModel<ViewHealthCheckupEventStudentModel>> response =
			ApiResponseWrapper<PagingModel<ViewHealthCheckupEventStudentModel>>
				.Success(result, "Get health checkup event sign-ups successfully for student with id: " + studentId);

		return Ok(response);
	}

	[HttpPatch("{eventId}/students/{studentId}/approve")]
	[Authorize(Roles = nameof(AccountRole.SchoolNurse))]
	public async Task<IActionResult> ApproveStudent(string eventId, string studentId)
	{
		string nurseId = User.Claims.GetUserIdFromJwtToken();

		await _healthCheckupEventStudentService.ApproveStudentToEventAsync(eventId, studentId, nurseId);

		ApiResponseWrapper<string> response = ApiResponseWrapper<string>
			.Success(string.Empty, "Student approved successfully with id: " + studentId);

		return Ok(response);
	}

	[HttpPatch("{eventId}/students/{studentId}/reject")]
	[Authorize(Roles = nameof(AccountRole.SchoolNurse))]
	public async Task<IActionResult> RejectStudent(string eventId, string studentId)
	{
		string nurseId = User.Claims.GetUserIdFromJwtToken();

		await _healthCheckupEventStudentService.RejectStudentFromEventAsync(eventId, studentId, nurseId);

		ApiResponseWrapper<string> response = ApiResponseWrapper<string>
			.Success(string.Empty, "Student rejected successfully with id: " + studentId);

		return Ok(response);
	}

	[HttpPatch("{eventId}/students/{studentId}/complete")]
	[Authorize(Roles = nameof(AccountRole.SchoolNurse))]
	public async Task<IActionResult> CompleteStudentVaccination(string eventId, string studentId,
		[FromBody] CompleteVaccinationRequest request)
	{
		if (!ModelState.IsValid)
			return ValidationErrorResponse();

		string nurseId = User.Claims.GetUserIdFromJwtToken();

		await _healthCheckupEventStudentService.CompleteStudentEventAsync(
			eventId, studentId, nurseId, request.ResultSummary);

		ApiResponseWrapper<string> response = ApiResponseWrapper<string>
			.Success(string.Empty, "Health checkup completion recorded successfully for student with id: " + studentId);

		return Ok(response);
	}

	[HttpPatch("{eventId}/students/{studentId}/note")]
	[Authorize(Roles = nameof(AccountRole.Parent))]
	public async Task<IActionResult> UpdateNote(string eventId, string studentId,
		[FromBody] UpdateNoteRequest request)
	{
		if (!ModelState.IsValid)
			return ValidationErrorResponse();

		await _healthCheckupEventStudentService.UpdateNote(eventId, studentId, request.Note);

		ApiResponseWrapper<string> response = ApiResponseWrapper<string>
			.Success(string.Empty, "Note updated successfully for student with id: " + studentId);

		return Ok(response);
	}



	// ---------- Shared  ----------

	[HttpGet("{eventId}/students/{studentId}")]
	[Authorize()]
	public async Task<IActionResult> GetVaccineEventStudentDetail(string eventId, string studentId)
	{
		string requesterId = User.Claims.GetUserIdFromJwtToken();

		var result = await _healthCheckupEventStudentService.ViewHealthCheckupEventStudentDetail(
			studentId, eventId);

		ApiResponseWrapper<ViewHealthCheckupEventStudentDetailModel> response =
			ApiResponseWrapper<ViewHealthCheckupEventStudentDetailModel>
				.Success(result, "Get health checkup event sign-up successfully for student with id: " + studentId);

		return Ok(response);
	}


	private IActionResult ValidationErrorResponse()
	{
		var errors = ModelState
			.Where(kvp => kvp.Value?.Errors.Count > 0)
			.ToDictionary(
				kvp => kvp.Key,
				kvp => kvp.Value!.Errors.Select(e => e.ErrorMessage).ToArray()
			);

		return BadRequest(ApiResponseWrapper<object>.ValidationError(errors));
	}
}
