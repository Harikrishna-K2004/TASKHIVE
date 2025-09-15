package com.member_service.member_service.repository;

import com.member_service.member_service.entity.Member;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.Optional;

@Repository
public interface MemberRepository extends JpaRepository<Member , Long> {
    Optional<Member> findByEmail(String email);
    void deleteByEmail(String email);
}
