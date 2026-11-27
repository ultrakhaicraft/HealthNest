using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace SchoolMedical_DataAccess.Migrations
{
    /// <inheritdoc />
    public partial class RefactorHealthCheckupEventStudentTable : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {

			migrationBuilder.AddColumn<string>(
			   name: "SignUpId",
			   table: "healthcheckupevent_student",
			   type: "varchar(50)",
			   maxLength: 50,
			   nullable: true,
			   defaultValue: "");

			migrationBuilder.Sql("UPDATE healthcheckupevent_student SET SignUpId = UUID() WHERE SignUpId IS NULL;");

			migrationBuilder.CreateIndex(
				name: "UX_HealthCheckupEventStudent_Event_Student",
				table: "healthcheckupevent_student",
				columns: new[] { "HealthcheckupeventId", "StudentId" },
				unique: true);


			migrationBuilder.DropPrimaryKey(
                name: "PRIMARY",
                table: "healthcheckupevent_student");


			migrationBuilder.AlterColumn<string>(
				name: "SignUpId", table: "healthcheckupevent_student",
				type: "varchar(50)", maxLength: 50, nullable: false,
				oldClrType: typeof(string), oldType: "varchar(50)", oldNullable: true);

			migrationBuilder.AddPrimaryKey(name: "PRIMARY", table: "healthcheckupevent_student", column: "SignUpId");

			migrationBuilder.AlterColumn<string>(
                name: "Note",
                table: "vaccineevent_student",
                type: "text",
                nullable: true,
                oldClrType: typeof(string),
                oldType: "longtext",
                oldNullable: true);

           

            migrationBuilder.AddColumn<string>(
                name: "CheckedBy",
                table: "healthcheckupevent_student",
                type: "varchar(50)",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "Note",
                table: "healthcheckupevent_student",
                type: "text",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "RegisteredByParent",
                table: "healthcheckupevent_student",
                type: "varchar(50)",
                nullable: false,
                defaultValue: "");

            migrationBuilder.AddColumn<DateTime>(
                name: "UpdatedAt",
                table: "healthcheckupevent_student",
                type: "datetime(6)",
                nullable: false,
                defaultValue: new DateTime(1, 1, 1, 0, 0, 0, 0, DateTimeKind.Unspecified));

            migrationBuilder.AddPrimaryKey(
                name: "PRIMARY",
                table: "healthcheckupevent_student",
                column: "SignUpId");

            migrationBuilder.CreateIndex(
                name: "IX_healthcheckupevent_student_CheckedBy",
                table: "healthcheckupevent_student",
                column: "CheckedBy");

            migrationBuilder.CreateIndex(
                name: "IX_healthcheckupevent_student_RegisteredByParent",
                table: "healthcheckupevent_student",
                column: "RegisteredByParent");

            

            migrationBuilder.AddForeignKey(
                name: "FK_HealthCheckupEventStudent_Nurse",
                table: "healthcheckupevent_student",
                column: "CheckedBy",
                principalTable: "nurses",
                principalColumn: "Id",
                onDelete: ReferentialAction.SetNull);

            migrationBuilder.AddForeignKey(
                name: "FK_HealthCheckupEventStudent_Parent",
                table: "healthcheckupevent_student",
                column: "RegisteredByParent",
                principalTable: "parents",
                principalColumn: "Id",
                onDelete: ReferentialAction.Restrict);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_HealthCheckupEventStudent_Nurse",
                table: "healthcheckupevent_student");

            migrationBuilder.DropForeignKey(
                name: "FK_HealthCheckupEventStudent_Parent",
                table: "healthcheckupevent_student");

            migrationBuilder.DropPrimaryKey(
                name: "PRIMARY",
                table: "healthcheckupevent_student");

            migrationBuilder.DropIndex(
                name: "IX_healthcheckupevent_student_CheckedBy",
                table: "healthcheckupevent_student");

            migrationBuilder.DropIndex(
                name: "IX_healthcheckupevent_student_RegisteredByParent",
                table: "healthcheckupevent_student");

            migrationBuilder.DropIndex(
                name: "UX_HealthCheckupEventStudent_Event_Student",
                table: "healthcheckupevent_student");

            migrationBuilder.DropColumn(
                name: "SignUpId",
                table: "healthcheckupevent_student");

            migrationBuilder.DropColumn(
                name: "CheckedBy",
                table: "healthcheckupevent_student");

            migrationBuilder.DropColumn(
                name: "Note",
                table: "healthcheckupevent_student");

            migrationBuilder.DropColumn(
                name: "RegisteredByParent",
                table: "healthcheckupevent_student");

            migrationBuilder.DropColumn(
                name: "UpdatedAt",
                table: "healthcheckupevent_student");

            migrationBuilder.AlterColumn<string>(
                name: "Note",
                table: "vaccineevent_student",
                type: "longtext",
                nullable: true,
                oldClrType: typeof(string),
                oldType: "text",
                oldNullable: true);

            migrationBuilder.AddPrimaryKey(
                name: "PK_healthcheckupevent_student",
                table: "healthcheckupevent_student",
                columns: new[] { "HealthcheckupeventId", "StudentId" });
        }
    }
}
