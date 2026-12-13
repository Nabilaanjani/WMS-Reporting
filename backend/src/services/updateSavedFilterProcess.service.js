const authorizationService = require("./authorization.service");
const filterValidationService = require("./filterValidation.service");
const savedReportFilterService = require("./savedReportFilter.service");
const activityLogService = require("./activityLog.service");

// Main process: Update Saved Report Filter
const updateSavedReportFilter = async ({
  userId,
  filterId,
  filterData
}) => {
  try {
    // STEP 1: Validate filter ID
    if (
      !Number.isInteger(Number(filterId)) ||
      Number(filterId) <= 0
    ) {
      return {
        statusCode: 400,
        success: false,
        message: "Invalid filter ID"
      };
    }

    // STEP 2: Authorization
    const authorization =
      await authorizationService.canUpdateSavedReportFilter(userId);

    if (!authorization.authorized) {
      if (authorization.reason === "USER_NOT_FOUND") {
        return {
          statusCode: 401,
          success: false,
          message: "User not found"
        };
      }

      return {
        statusCode: 403,
        success: false,
        message: "You do not have permission to update saved report filters"
      };
    }

    // STEP 3: Validate filter data
    const validation =
      await filterValidationService.validateSavedFilter(filterData);

    if (!validation.isValid) {
      return {
        statusCode: 400,
        success: false,
        message: "Filter validation failed",
        errors: validation.errors
      };
    }

    // STEP 4: Check whether the filter exists
    const existingFilter =
      await savedReportFilterService.getSavedFilterById(filterId);

    if (!existingFilter) {
      return {
        statusCode: 404,
        success: false,
        message: "Saved report filter not found"
      };
    }

    // STEP 5: Update saved report filter
    const updatedFilter =
      await savedReportFilterService.updateSavedFilter(
        filterId,
        filterData
      );

    if (!updatedFilter) {
      return {
        statusCode: 404,
        success: false,
        message: "Saved report filter could not be updated"
      };
    }

    // STEP 6: Create activity log after successful update
    await activityLogService.createActivityLog({
      user_id: Number(userId),
      entity_type: "Saved Report Filter",
      entity_id: Number(filterId),
      action: "UPDATE",
      description: `Saved report filter "${updatedFilter.filter_name}" was updated`
    });

    // STEP 7: Return success response
    return {
      statusCode: 200,
      success: true,
      message: "Saved report filter updated successfully",
      data: updatedFilter
    };

  } catch (error) {
    console.error("Update Saved Filter Process Error:", error);

    return {
      statusCode: 500,
      success: false,
      message: "An error occurred while updating the saved report filter"
    };
  }
};

module.exports = {
  updateSavedReportFilter
};