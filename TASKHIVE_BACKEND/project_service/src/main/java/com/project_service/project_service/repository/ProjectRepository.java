package com.project_service.project_service.repository;

import com.project_service.project_service.entity.Project;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ProjectRepository extends JpaRepository<Project , Long> {
    @Query("SELECT p FROM Project p WHERE p.manager = :email")
    List<Project> findManagerProjectsByEmail(@Param("email") String email);

    @Query("SELECT p FROM Project p WHERE :email MEMBER OF p.members")
    List<Project> findMemberProjectByEmail(@Param("email") String email);

}
