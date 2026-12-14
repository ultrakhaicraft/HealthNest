using HealthNest_DAO.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Design;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace HealthNest_DAO;

public class SchoolhealthdbContextFactory : IDesignTimeDbContextFactory<SchoolhealthdbContext>
{
	private readonly string connectionString = "";

	public SchoolhealthdbContext CreateDbContext(string[] args)
	{
		var optionsBuilder = new DbContextOptionsBuilder<SchoolhealthdbContext>();

		
		optionsBuilder.UseMySQL(connectionString);

		return new SchoolhealthdbContext(optionsBuilder.Options);
	}
}

