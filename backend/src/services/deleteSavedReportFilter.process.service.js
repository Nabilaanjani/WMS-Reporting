const authorizationService = require("./authorization.service");
const savedReportFilterService = require("./savedReportFilter.service");
const activityLogService = require("./activityLog.service");

// Main process: Delete Saved Report Filter
const deleteSavedReportFilter = async ({
  userId,
  filterId
}) => {
  try {
    // STEP 1: Validate User ID
    if (
      !Number.isInteger(Number(userId)) ||
      Number(userId) <= 0
    ) {
      return {
        statusCode: 400,
        success: false,
        message: "Invalid user ID"
      };
    }

    // STEP 2: Validate Filter ID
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

    // STEP 3: Authorization
    const authorization =
      await authorizationService.canDeleteSavedReportFilter(userId);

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
        message: "You do not have permission to delete saved report filters"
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

    // STEP 5: Delete saved report filter
    const deletedFilter =
      await savedReportFilterService.deleteSavedFilter(filterId);

    if (!deletedFilter) {
      return {
        statusCode: 404,
        success: false,
        message: "Saved report filter could not be deleted"
      };
    }

    // STEP 6: Create activity log
    await activityLogService.createActivityLog({
      user_id: Number(userId),
      entity_type: "Saved Report Filter",
      entity_id: Number(filterId),
      action: "DELETE",
      description: `Saved report filter "${deletedFilter.filter_name}" was deleted`
    });

    // STEP 7: Return success response
    return {
      statusCode: 200,
      success: true,
      message: "Saved report filter deleted successfully",
      data: deletedFilter
    };

  } catch (error) {
    console.error("Delete Saved Filter Process Error:", error);

    return {
      statusCode: 500,
      success: false,
      message: "An error occurred while deleting the saved report filter"
    };
  }
};

module.exports = {
  deleteSavedReportFilter
};