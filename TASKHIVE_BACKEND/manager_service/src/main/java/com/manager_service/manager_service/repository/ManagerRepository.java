package com.manager_service.manager_service.repository;


import com.manager_service.manager_service.entity.Manager;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface ManagerRepository extends JpaRepository<Manager , Long> {
    Optional<Manager> findByEmail(String email);
    void deleteByEmail(String email);
}
