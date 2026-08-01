package com.company.media.domain.repository;

import io.micronaut.data.annotation.Query;
import io.micronaut.data.jdbc.annotation.JdbcRepository;
import io.micronaut.data.model.query.builder.sql.Dialect;
import io.micronaut.data.repository.CrudRepository;

import com.company.media.domain.model.GalleryImage;

import java.util.List;
import java.util.UUID;

@JdbcRepository(dialect = Dialect.POSTGRES)
public interface GalleryImageRepository extends CrudRepository<GalleryImage, UUID> {

    @Query("SELECT * FROM gallery_images WHERE category = :category AND deleted_at IS NULL ORDER BY sort_order, created_at")
    List<GalleryImage> findAllByCategoryOrderBySortOrder(String category);

    @Query("SELECT * FROM gallery_images WHERE deleted_at IS NULL ORDER BY category, sort_order, created_at")
    List<GalleryImage> findAllOrderByCategoryAndSortOrder();
}
