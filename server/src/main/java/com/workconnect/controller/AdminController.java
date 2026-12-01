package com.workconnect.controller;

import jakarta.servlet.http.HttpServletRequest;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.workconnect.dto.AdminDashboardResponse;
import com.workconnect.dto.BlockUserRequest;
import com.workconnect.dto.UserResponse;
import com.workconnect.dto.VerifyWorkerRequest;
import com.workconnect.dto.WorkerResponse;
import com.workconnect.service.AdminService;

/**
 *
 * AdminController (admin only)
 * GET   /api/admin/dashboard
 * PATCH /api/admin/workers/{id}/verification   {"approve": true}  or  {"approve": false, "reason": "..."}
 * PATCH /api/admin/users/{id}/block            {"blocked": true}
 *
 */

@RestController
@RequestMapping("/api/admin")
public class AdminController {

	private final AdminService adminService;

	public AdminController(AdminService adminService) {
		this.adminService = adminService;
	}

	@GetMapping("/dashboard")
	public AdminDashboardResponse getDashboard(HttpServletRequest httpRequest) {
		return adminService.getDashboard(httpRequest);
	}

	@PatchMapping("/workers/{workerId}/verification")
	public WorkerResponse verifyWorker(@PathVariable Long workerId, @RequestBody VerifyWorkerRequest request, HttpServletRequest httpRequest) {
		return adminService.verifyWorker(workerId, request, httpRequest);
	}

	@PatchMapping("/users/{userId}/block")
	public UserResponse setBlocked(@PathVariable Long userId, @RequestBody BlockUserRequest request, HttpServletRequest httpRequest) {
		return adminService.setBlocked(userId, request.blocked(), httpRequest);
	}
}
