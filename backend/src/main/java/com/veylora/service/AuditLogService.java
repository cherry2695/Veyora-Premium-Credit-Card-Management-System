package com.veylora.service;

import com.veylora.dto.admin.AdminDtos.AuditLogResponse;
import com.veylora.dto.common.PagedResponse;
import com.veylora.entity.AuditLog;
import com.veylora.entity.User;
import com.veylora.mapper.EntityMapper;
import com.veylora.repository.AuditLogRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class AuditLogService {

    private final AuditLogRepository auditLogRepository;
    private final EntityMapper mapper;

    @Transactional
    public void record(User actor, String action, String entityType, String entityId, String details, String ipAddress) {
        AuditLog entry = AuditLog.builder()
                .actorUser(actor)
                .actorEmail(actor != null ? actor.getEmail() : "SYSTEM")
                .action(action)
                .entityType(entityType)
                .entityId(entityId)
                .details(details)
                .ipAddress(ipAddress)
                .build();
        auditLogRepository.save(entry);
    }

    @Transactional(readOnly = true)
    public PagedResponse<AuditLogResponse> listAuditLogs(Pageable pageable) {
        Page<AuditLogResponse> page = auditLogRepository.findAllByOrderByCreatedAtDesc(pageable)
                .map(mapper::toAuditLogResponse);
        return PagedResponse.from(page);
    }
}
